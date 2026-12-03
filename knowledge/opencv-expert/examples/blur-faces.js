// Worked example (used in peekguard.worker.js): hide every face in an RGBA Mat before saving a snapshot.
// Pixelate to 7 blocks across, then Gaussian-blur, then outline. Every temporary Mat is deleted.
function blurFaces(cv, rgba, faces) {
  for (const f of faces) {
    const pad = Math.round(f.width * 0.15);
    const x = Math.max(0, f.x - pad), y = Math.max(0, f.y - pad);
    const w = Math.min(rgba.cols - x, f.width + pad * 2), h = Math.min(rgba.rows - y, f.height + pad * 2);
    const roi = rgba.roi(new cv.Rect(x, y, w, h)); // shares pixels with rgba
    const small = new cv.Mat();
    try {
      cv.resize(roi, small, new cv.Size(7, Math.max(1, Math.round(7 * h / w))), 0, 0, cv.INTER_AREA);
      cv.resize(small, roi, new cv.Size(w, h), 0, 0, cv.INTER_NEAREST);
      const k = Math.max(3, (Math.round(w / 8) | 1)); // odd kernel
      cv.GaussianBlur(roi, roi, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT);
      cv.rectangle(rgba, new cv.Point(x, y), new cv.Point(x + w, y + h), new cv.Scalar(255, 69, 58, 255), 3);
    } finally {
      roi.delete();
      small.delete();
    }
  }
}
module.exports = { blurFaces };
