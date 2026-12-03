// PeekGuard main page: camera, UI, alerts and the peek log.
// All computer vision happens in peekguard.worker.js (OpenCV.js on WebAssembly).
import * as db from './db.js';

const $ = (id) => document.getElementById(id);
const FRAME_MS = 200;            // about 5 checks per second
const CAMERA_MAX_W = 640;        // frames are shrunk before detection: faster, less memory
const PHOTO_MAX_W = 960;
const DETECT_TIMEOUT_MS = 15000; // a frame that takes longer means the worker is stuck
const INIT_TIMEOUT_MS = 90000;
const NEEDED = { low: 10, medium: 5, high: 1 }; // frames in a row with 2+ faces before alerting
const CLEAR_FRAMES = 5;          // frames with only you before the curtain lifts by itself

const state = {
  worker: null, ready: false, cascade: null, nextId: 1, pending: new Map(),
  cameraSession: null, stream: null, guarding: false, busy: false, loopTimer: 0,
  streak: 0, clearStreak: 0, alertOn: false, armed: true,
  sensitivity: 'medium', sound: true, logUrls: [], saving: Promise.resolve(), resetting: false,
};
window.__peekguard = state; // handy in DevTools and for the QA tests

// ---------- small UI helpers ----------
function setStatus(text, tone = 'ok') {
  $('status-text').textContent = text;
  $('status').dataset.tone = tone;
}
function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  $('toasts').append(el);
  setTimeout(() => el.remove(), 4200);
}
function showBanner(text) {
  $('banner-text').textContent = text;
  $('banner').hidden = false;
}
function setReady(ready) {
  state.ready = ready;
  document.body.dataset.state = ready ? 'ready' : 'loading';
  document.querySelectorAll('.needs-ready').forEach((b) => { b.disabled = !ready; });
}

// ---------- the face model (Haar cascade), cached in IndexedDB ----------
async function loadCascade() {
  try {
    const cached = await db.getAsset('cascade');
    if (cached && cached.bytes) return cached.bytes;
  } catch (_) { /* fall through to download */ }
  const res = await fetch('vendor/opencv/haarcascade_frontalface_default.xml');
  if (!res.ok) throw new Error('Could not download the face model (' + res.status + ')');
  const bytes = await res.arrayBuffer();
  db.putAsset('cascade', { bytes, savedAt: Date.now(), source: 'opencv/data/haarcascades/haarcascade_frontalface_default.xml' })
    .catch(() => { /* storage full or private mode: still works, just downloads next time */ });
  return bytes;
}

// ---------- the vision worker ----------
function startWorker() {
  setReady(false);
  setStatus('Loading OpenCV…', 'busy');
  const worker = new Worker('peekguard.worker.js');
  state.worker = worker;
  const initTimer = setTimeout(() => {
    setStatus('OpenCV did not load', 'error');
    showBanner('OpenCV is taking too long to load. Check your connection, then reload.');
  }, INIT_TIMEOUT_MS);

  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'ready') {
      clearTimeout(initTimer);
      setReady(true);
      setStatus(state.guarding ? 'Guarding' : 'Ready', state.guarding ? 'live' : 'ok');
      return;
    }
    const job = m.id && state.pending.get(m.id);
    if (job) {
      state.pending.delete(m.id);
      clearTimeout(job.timer);
      if (m.type === 'result') job.resolve(m); else job.reject(new Error(m.message));
    } else if (m.type === 'error') {
      clearTimeout(initTimer);
      setStatus('Something went wrong', 'error');
      showBanner('PeekGuard could not start: ' + m.message);
    }
  };
  worker.onerror = (e) => {
    clearTimeout(initTimer);
    setStatus('Something went wrong', 'error');
    showBanner('The vision worker failed to load' + (e.message ? ': ' + e.message : '.'));
  };
  // send a copy: the original stays here so a restarted worker can use it too
  const copy = state.cascade.slice(0);
  worker.postMessage({ type: 'init', cascade: copy }, [copy]);
}

function restartWorker(reason) {
  if (state.worker) state.worker.terminate();
  for (const job of state.pending.values()) { clearTimeout(job.timer); job.reject(new Error('restarted')); }
  state.pending.clear();
  state.busy = false;
  toast(reason);
  startWorker();
}

/** Draw a video frame or image into a small canvas, hand it to the worker, wait for the faces. */
async function detect(source, { snapshot = false, maxW = CAMERA_MAX_W, minFaceRatio = 0.08 } = {}) {
  const sw = source.videoWidth || source.naturalWidth;
  const sh = source.videoHeight || source.naturalHeight;
  const scale = Math.min(1, maxW / sw);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
  const bitmap = await createImageBitmap(canvas);
  const id = state.nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      state.pending.delete(id);
      reject(new Error('timeout'));
      restartWorker('The vision worker got stuck, so PeekGuard restarted it.');
    }, DETECT_TIMEOUT_MS);
    state.pending.set(id, { resolve, reject, timer });
    state.worker.postMessage({ type: 'detect', id, bitmap, snapshot, minFaceRatio }, [bitmap]);
  });
}

// ---------- live camera ----------
async function startGuarding() {
  const embedded = window.top !== window;
  const policy = document.permissionsPolicy || document.featurePolicy;
  if (policy?.allowsFeature('camera') === false) {
    showDenied(embedded
      ? 'This preview does not allow camera access. Open PeekGuard in a new tab to use Live camera.'
      : 'Camera access is blocked by this page’s settings. You can still test PeekGuard with a photo.', embedded);
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showDenied('The camera is not available here. Open PeekGuard directly in a browser over HTTPS, or test with a photo.', embedded);
    return;
  }
  const session = {};
  state.cameraSession = session;
  $('camera-empty').hidden = false;
  $('camera-denied').hidden = true;
  $('start-btn').disabled = true;
  setStatus('Asking for the camera…', 'busy');
  const video = $('video');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false,
    });
    if (state.cameraSession !== session) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    state.stream = stream;
    stream.getVideoTracks().forEach((track) => track.addEventListener('ended', () => {
      if (state.cameraSession !== session) return;
      stopGuarding();
      showDenied('The camera disconnected or access was turned off. Check the camera, then try again.');
    }, { once: true }));
    video.srcObject = stream;
    await video.play();
  } catch (err) {
    if (state.cameraSession !== session) return;
    const playbackFailed = Boolean(state.stream);
    stopGuarding();
    if (playbackFailed) {
      showDenied('The camera connected, but the video could not start. Select Start guarding to try again.');
    } else if (err.name === 'NotAllowedError' && embedded) {
      showDenied('Camera access was blocked in this preview. Open PeekGuard in a new tab and allow camera access there.', true);
    } else {
      const details = {
        NotAllowedError: 'Allow camera access in your browser’s site settings, then select Start guarding again.',
        NotFoundError: 'No camera was found on this device. You can still test PeekGuard with a photo.',
        NotReadableError: 'The camera could not start. Close other apps using it, check your device’s camera settings, then try again.',
      };
      showDenied(details[err.name] || 'The camera could not start. Check that it is connected, then try again.');
    }
    return;
  }
  if (state.cameraSession !== session) return;
  $('camera-empty').hidden = true;
  $('face-count').textContent = 'Checking for faces…';
  $('live-chip').dataset.alert = 'false';
  $('live-chip').hidden = false;
  document.body.classList.add('guarding');
  state.guarding = true;
  state.streak = 0; state.clearStreak = 0; state.armed = true;
  $('start-btn').textContent = 'Stop guarding';
  $('start-btn').disabled = false;
  setStatus('Guarding', 'live');
  loop(session);
}

function stopGuarding() {
  state.cameraSession = null;
  state.guarding = false;
  clearTimeout(state.loopTimer);
  if (state.stream) state.stream.getTracks().forEach((t) => t.stop());
  state.stream = null;
  $('video').srcObject = null;
  const ov = $('overlay');
  ov.getContext('2d').clearRect(0, 0, ov.width, ov.height);
  $('live-chip').hidden = true;
  $('camera-empty').hidden = false;
  document.body.classList.remove('guarding');
  $('start-btn').textContent = 'Start guarding';
  $('start-btn').disabled = !state.ready;
  hideCurtain();
  if (state.ready) setStatus('Ready', 'ok');
}

function showDenied(text, openDirectly = false) {
  $('denied-text').textContent = text;
  $('camera-direct').hidden = !openDirectly;
  $('camera-empty').hidden = true;
  $('camera-denied').hidden = false;
  setStatus('Camera unavailable', 'error');
}

async function loop(session) {
  if (state.cameraSession !== session) return;
  const video = $('video');
  if (!state.busy && state.ready && video.readyState >= 2) {
    state.busy = true;
    try {
      const needed = NEEDED[state.sensitivity] || 5;
      const wantSnapshot = state.armed && !state.alertOn && state.streak + 1 >= needed;
      const r = await detect(video, { snapshot: wantSnapshot, minFaceRatio: 0 });
      if (state.cameraSession === session) handleFrame(r, needed);
    } catch (_) { /* timeouts already restart the worker */ }
    state.busy = false;
  }
  if (state.cameraSession === session) state.loopTimer = setTimeout(() => loop(session), FRAME_MS);
}

function handleFrame(r, needed) {
  state.wasmHeap = r.wasmHeap;
  drawBoxes(r);
  const n = r.faces.length;
  $('face-count').textContent = n === 1 ? '1 face' : n + ' faces';
  $('live-chip').dataset.alert = n >= 2 ? 'true' : 'false';
  if (n >= 2) {
    state.streak++;
    state.clearStreak = 0;
    if (state.armed && !state.alertOn && state.streak >= needed && r.snapshot) {
      raiseAlert(n, r.snapshot, 'camera');
    }
  } else {
    state.streak = 0;
    state.armed = true; // the peeker left: the next peek will alert again
    if (state.alertOn && ++state.clearStreak >= CLEAR_FRAMES) hideCurtain();
  }
}

function drawBoxes(r) {
  const ov = $('overlay');
  if (ov.width !== r.width || ov.height !== r.height) { ov.width = r.width; ov.height = r.height; }
  const ctx = ov.getContext('2d');
  ctx.clearRect(0, 0, ov.width, ov.height);
  const many = r.faces.length >= 2;
  ctx.lineWidth = Math.max(2, r.width / 220);
  r.faces.forEach((f) => {
    ctx.strokeStyle = many ? '#ff453a' : '#30d158';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(f.x, f.y, f.width, f.height, f.width * 0.12) : ctx.rect(f.x, f.y, f.width, f.height);
    ctx.stroke();
  });
}

// ---------- alert ----------
function beep() {
  if (!state.sound) return;
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(); const g = ac.createGain();
    o.frequency.value = 880; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ac.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.35);
    o.start(); o.stop(ac.currentTime + 0.4);
    o.onended = () => ac.close();
  } catch (_) { /* sound is optional */ }
}

async function raiseAlert(n, snapshot, source) {
  state.alertOn = true;
  state.armed = false;
  state.clearStreak = 0;
  $('curtain-text').textContent = `PeekGuard saw ${n} faces. Your screen is hidden until only you are in view.`;
  $('curtain').hidden = false;
  document.body.classList.add('curtained');
  $('curtain-ok').focus();
  setStatus('Peek detected', 'alert');
  beep();
  await saveEvent(n, snapshot, source);
}

function hideCurtain() {
  if (!state.alertOn) return;
  state.alertOn = false;
  $('curtain').hidden = true;
  document.body.classList.remove('curtained');
  if (state.guarding) setStatus('Guarding', 'live');
}

function saveEvent(faces, snapshot, source) {
  if (state.resetting) return Promise.resolve();
  // chain saves so Reset app data can wait for the last one to finish
  state.saving = state.saving.then(async () => {
    try {
      await db.addEvent({ time: Date.now(), faces, source, snapshot });
      await renderLog();
    } catch (err) {
      toast(err && err.name === 'QuotaExceededError'
        ? 'Storage is full. Clear the peek log to save new events.'
        : 'Could not save this event.');
    }
  });
  return state.saving;
}

// ---------- test with a photo ----------
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('That file could not be opened as an image.'));
    img.src = src;
  });
}

async function runPhoto(src, label) {
  setStatus('Looking for faces…', 'busy');
  try {
    const img = await loadImage(src);
    const r = await detect(img, { snapshot: true, maxW: PHOTO_MAX_W });
    state.wasmHeap = r.wasmHeap;
    const out = $('photo-result');
    if (out.dataset.url) URL.revokeObjectURL(out.dataset.url);
    out.dataset.url = URL.createObjectURL(r.snapshot);
    out.src = out.dataset.url;
    out.hidden = false;
    $('photo-empty').hidden = true;
    $('photo-controls').hidden = false;
    const n = r.faces.length;
    const v = $('verdict');
    v.hidden = false;
    v.dataset.tone = n >= 2 ? 'alert' : n === 1 ? 'ok' : 'neutral';
    if (n >= 2) {
      v.innerHTML = `<strong>${n} faces found.</strong> Someone could be reading your screen. This was saved to the peek log with every face blurred.`;
      beep();
      await saveEvent(n, r.snapshot, 'photo');
    } else if (n === 1) {
      v.innerHTML = '<strong>1 face found.</strong> Just you. Your screen is safe.';
    } else {
      v.innerHTML = '<strong>No faces found.</strong> Try a brighter photo where faces look toward the camera.';
    }
    setStatus(`Done in ${r.ms} ms`, 'ok');
    if (label) out.alt = label + ', with faces blurred';
  } catch (err) {
    setStatus('Ready', 'ok');
    if (err.message !== 'restarted' && err.message !== 'timeout') toast(err.message);
  } finally {
    if (src.startsWith('blob:')) URL.revokeObjectURL(src);
  }
}

// ---------- peek log ----------
async function renderLog() {
  const events = await db.listEvents();
  state.logUrls.forEach((u) => URL.revokeObjectURL(u));
  state.logUrls = [];
  const ul = $('log');
  ul.textContent = '';
  for (const ev of events) {
    const li = document.createElement('li');
    li.className = 'card';
    const img = document.createElement('img');
    if (ev.snapshot) {
      const url = URL.createObjectURL(ev.snapshot);
      state.logUrls.push(url);
      img.src = url;
    }
    img.alt = `Snapshot with ${ev.faces} blurred faces`;
    const meta = document.createElement('div');
    meta.className = 'meta';
    const when = new Date(ev.time);
    meta.innerHTML = `<strong>${ev.faces} faces</strong><span>${when.toLocaleDateString()} · ${when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</span><span class="tag">${ev.source === 'photo' ? 'Photo test' : 'Live camera'}</span>`;
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'icon-btn';
    del.setAttribute('aria-label', 'Delete this event');
    del.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    del.onclick = async () => { await db.deleteEvent(ev.id); renderLog(); };
    li.append(img, meta, del);
    ul.append(li);
  }
  $('log-count').textContent = events.length ? String(events.length) : '';
  $('empty-log').hidden = events.length > 0;
  $('clear-log').hidden = events.length === 0;
  $('storage-line').textContent = `Using ${await db.storageLine()} on this device. Saved in this browser only.`;
}

// ---------- wiring ----------
function showTab(which) {
  const camera = which === 'camera';
  $('tab-camera').setAttribute('aria-selected', String(camera));
  $('tab-photo').setAttribute('aria-selected', String(!camera));
  $('panel-camera').hidden = !camera;
  $('panel-photo').hidden = camera;
  if (!camera && state.cameraSession) stopGuarding();
}

function wire() {
  $('tab-camera').onclick = () => showTab('camera');
  $('tab-photo').onclick = () => showTab('photo');
  $('denied-photo').onclick = () => showTab('photo');
  $('start-btn').onclick = () => (state.guarding ? stopGuarding() : startGuarding());
  $('curtain-ok').onclick = () => hideCurtain();
  $('banner-btn').onclick = () => location.reload();

  $('sensitivity').onchange = (e) => { state.sensitivity = e.target.value; db.setSetting('sensitivity', state.sensitivity); };
  $('sound').onchange = (e) => { state.sound = e.target.checked; db.setSetting('sound', state.sound); };

  const pick = () => $('file-input').click();
  $('choose-btn').onclick = pick;
  $('choose-btn-2').onclick = pick;
  $('file-input').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) runPhoto(URL.createObjectURL(f), f.name);
    e.target.value = '';
  };
  for (const [id, file, label] of [
    ['sample-alone', 'samples/alone.jpg', 'Sample: working alone'],
    ['sample-alone-2', 'samples/alone.jpg', 'Sample: working alone'],
    ['sample-peek', 'samples/peek.jpg', 'Sample: someone peeking'],
    ['sample-peek-2', 'samples/peek.jpg', 'Sample: someone peeking'],
  ]) $(id).onclick = () => runPhoto(file, label);

  $('clear-log').onclick = async () => { await db.clearEvents(); renderLog(); toast('Peek log cleared.'); };
  $('reset-btn').onclick = () => $('reset-confirm').showModal();
  $('reset-cancel').onclick = () => $('reset-confirm').close();
  $('reset-ok').onclick = async () => {
    $('reset-confirm').close();
    state.resetting = true;
    stopGuarding();
    if (state.worker) state.worker.terminate();
    setReady(false);
    setStatus('Resetting…', 'busy');
    await state.saving; // let any save in progress finish first
    try {
      await db.resetAll({ onBlocked: () => showBanner('Close other PeekGuard tabs to finish the reset.') });
      location.reload();
    } catch (err) {
      showBanner('Reset failed. In Chrome: Inspect → Application → Storage → Clear site data.');
    }
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.alertOn) hideCurtain(); });
}

async function main() {
  wire();
  setStatus('Opening your log…', 'busy');
  const blockedTimer = setTimeout(() => showBanner('PeekGuard is open in another tab with an older version. Close the other tab, then reload.'), 6000);
  try {
    await db.openDB({ onBlocked: () => showBanner('Close other PeekGuard tabs, then reload.') });
    clearTimeout(blockedTimer);
    state.sensitivity = await db.getSetting('sensitivity', 'medium');
    state.sound = await db.getSetting('sound', true);
    $('sensitivity').value = state.sensitivity;
    $('sound').checked = state.sound;
    await renderLog();
  } catch (err) {
    clearTimeout(blockedTimer);
    showBanner('Your saved log could not be opened. Use Reset app data at the bottom of the page if this keeps happening.');
  }
  try {
    setStatus('Loading the face model…', 'busy');
    state.cascade = await loadCascade();
    startWorker();
  } catch (err) {
    setStatus('Could not start', 'error');
    showBanner(err.message + ' Check your connection, then reload.');
  }
}

main();
