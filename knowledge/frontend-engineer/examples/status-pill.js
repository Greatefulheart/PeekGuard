// Worked example: one status pill with tones (busy / ok / live / alert / error), announced to screen readers via aria-live.
function setStatus(text, tone = 'ok') {
  document.getElementById('status-text').textContent = text;
  document.getElementById('status').dataset.tone = tone; // CSS shows spinner or colored dot per tone
}
