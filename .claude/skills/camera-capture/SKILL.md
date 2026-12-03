---
name: camera-capture
description: Capture webcam frames with getUserMedia safely: permission timing, error handling, mirrored preview, stopping tracks.
---

# camera-capture

- Ask only after a user action; never on page load.
- Handle NotAllowedError and NotFoundError with clear next steps, including a no-camera alternative.
- Stop every track when guarding stops.
- Remember: camera needs https (or localhost).

Used by: camera-expert.
