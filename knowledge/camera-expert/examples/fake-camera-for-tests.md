# Testing the camera without a camera
Chrome flags let tests feed a video file as the webcam:
`--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-video-capture=cam.y4m`
`tests/make_fake_camera.py` builds `cam.y4m` from the samples (alone → peek → alone), so the full alert cycle can be tested automatically.
