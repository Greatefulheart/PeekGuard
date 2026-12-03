// Worked example (js/app.js): ask for the camera only after a click; handle errors; turn it fully off.
async function startCamera(video, onError) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false,
    });
    video.srcObject = stream;
    await video.play();
    return stream;
  } catch (err) {
    onError(err.name === 'NotFoundError' ? 'No camera found. Try a photo instead.'
          : err.name === 'NotReadableError' ? 'Another app is using the camera.'
          : 'Camera is blocked. Allow it from the icon left of the address bar, then reload.');
    return null;
  }
}
function stopCamera(video, stream) {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  video.srcObject = null;
}
