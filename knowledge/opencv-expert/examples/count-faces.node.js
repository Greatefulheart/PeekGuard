// Worked example: count faces in the two sample photos with the exact opencv.js the app serves.
// Run from the repo root:  node knowledge/opencv-expert/examples/count-faces.node.js
// Expected: alone.jpg -> 1 face, peek.jpg -> 2 faces. Needs: python3 + Pillow (to decode JPEG into RGBA).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '../../..');

function ready(raw) {
  if (raw instanceof Promise) return raw;
  if (raw.Mat) return Promise.resolve(raw);
  return new Promise((res) => raw.then((m) => { delete m.then; res(m); })); // thenable module: avoid infinite await
}

function rgba(file) {
  const py = 'from PIL import Image;import sys;im=Image.open(sys.argv[1]).convert("RGBA");' +
             'sys.stdout.buffer.write(im.size[0].to_bytes(4,"little")+im.size[1].to_bytes(4,"little")+im.tobytes())';
  const buf = execFileSync('python3', ['-c', py, file], { maxBuffer: 1e8 });
  return { width: buf.readUInt32LE(0), height: buf.readUInt32LE(4), data: new Uint8Array(buf.subarray(8)) };
}

(async () => {
  const cv = await ready(require(path.join(root, 'vendor/opencv/opencv.js')));
  const xml = fs.readFileSync(path.join(root, 'vendor/opencv/haarcascade_frontalface_default.xml'));
  cv.FS_createDataFile('/', 'face.xml', new Uint8Array(xml), true, false, false);
  const classifier = new cv.CascadeClassifier();
  if (!classifier.load('face.xml')) throw new Error('cascade failed to load');

  for (const name of ['alone', 'peek']) {
    const src = cv.matFromImageData(rgba(path.join(root, 'samples', name + '.jpg')));
    const gray = new cv.Mat();
    const faces = new cv.RectVector();
    try {
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
      cv.equalizeHist(gray, gray);
      const min = Math.round(0.08 * Math.min(src.cols, src.rows));
      classifier.detectMultiScale(gray, faces, 1.1, 5, 0, new cv.Size(min, min), new cv.Size(0, 0));
      console.log(`${name}.jpg -> ${faces.size()} face(s)`);
    } finally {
      src.delete(); gray.delete(); faces.delete();   // every Mat freed
    }
  }
  classifier.delete();
  process.exit(0);
})();
