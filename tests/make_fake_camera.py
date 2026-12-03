"""Build tests/cam.y4m: a fake webcam video (alone -> distant face -> alone) from the sample photos.
Chrome plays it as the camera with --use-file-for-fake-video-capture."""
import os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
alone = Image.open(os.path.join(root, 'samples', 'alone.jpg')).convert('RGB').resize((640, 480))
peeker = Image.open(os.path.join(root, 'samples', 'peek.jpg')).convert('RGB').crop((590, 55, 885, 320))
peek = alone.copy()
peek.paste(peeker.resize((44, 40), Image.Resampling.LANCZOS), (500, 65))
frames = [alone] * 20 + [peek] * 40 + [alone] * 25
with open(os.path.join(here, 'cam.y4m'), 'wb') as f:
    f.write(b'YUV4MPEG2 W640 H480 F10:1 Ip A1:1 C420jpeg\n')
    for im in frames:
        y, u, v = im.convert('YCbCr').split()
        f.write(b'FRAME\n' + y.tobytes() + u.resize((320, 240)).tobytes() + v.resize((320, 240)).tobytes())
print('wrote tests/cam.y4m with', len(frames), 'frames')
