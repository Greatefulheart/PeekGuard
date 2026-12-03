// Worked example (js/app.js): render the peek log newest-first from IndexedDB, revoking old object URLs.
async function renderLog(listEvents, ul, urls) {
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls.length = 0;
  ul.textContent = '';
  for (const ev of await listEvents()) {
    const li = document.createElement('li');
    const img = document.createElement('img');
    const url = URL.createObjectURL(ev.snapshot);
    urls.push(url);
    img.src = url;
    img.alt = `Snapshot with ${ev.faces} blurred faces`;
    li.append(img, document.createTextNode(new Date(ev.time).toLocaleString()));
    ul.append(li);
  }
}
