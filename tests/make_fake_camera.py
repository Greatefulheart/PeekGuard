"""Build tests/cam.y4m: a fake webcam video (alone -> someone peeking -> alone) from the sample photos.
Chrome plays it as the camera with --use-file-for-fake-video-capture."""
import os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
frames = []
for name, n in [('alone', 15), ('peek', 40), ('alone', 25)]:
    im = Image.open(os.path.join(root, 'samples', name + '.jpg')).convert('RGB').resize((640, 480))
    frames += [im] * n
with open(os.path.join(here, 'cam.y4m'), 'wb') as f:
    f.write(b'YUV4MPEG2 W640 H480 F10:1 Ip A1:1 C420jpeg\n')
    for im in frames:
        y, u, v = im.convert('YCbCr').split()
        f.write(b'FRAME\n' + y.tobytes() + u.resize((320, 240)).tobytes() + v.resize((320, 240)).tobytes())
print('wrote tests/cam.y4m with', len(frames), 'frames')
