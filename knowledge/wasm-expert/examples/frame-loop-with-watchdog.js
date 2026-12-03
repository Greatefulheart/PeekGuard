// Worked example (used in js/app.js): send camera frames to the worker with back-pressure and a watchdog.
// One frame in flight; ~5 fps; a frame that takes > 15 s means the worker is stuck -> restart it.
const pending = new Map();
let nextId = 1, busy = false;

async function detect(worker, video, restart) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 640 / video.videoWidth);
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
  const bitmap = await createImageBitmap(canvas);
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('timeout')); restart(); }, 15000);
    pending.set(id, { resolve, reject, timer });
    worker.postMessage({ type: 'detect', id, bitmap }, [bitmap]); // transferred, not copied
  });
}

function loop(worker, video, onFaces, restart) {
  if (!busy && video.readyState >= 2) {
    busy = true;
    detect(worker, video, restart).then(onFaces).catch(() => {}).finally(() => { busy = false; });
  }
  setTimeout(() => loop(worker, video, onFaces, restart), 200);
}
