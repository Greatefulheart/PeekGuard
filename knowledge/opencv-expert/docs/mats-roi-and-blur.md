# Mats, ROI, resize and blur
**Sources:** https://docs.opencv.org/4.13.0/d1/d78/tutorial_js_table_of_contents_core.html · https://docs.opencv.org/4.13.0/d2/df0/tutorial_js_table_of_contents_imgproc.html · https://docs.opencv.org/4.13.0/d0/d84/tutorial_js_usage.html

- `cv.matFromImageData(imageData)` gives a CV_8UC4 (RGBA) Mat. It is the worker-friendly replacement for `cv.imread`.
- `mat.roi(rect)` returns a Mat that *shares* pixels with its parent. Writing into it edits the parent. It must still be `.delete()`d (that frees the header).
- Pixelate: `cv.resize(roi, small, new cv.Size(7, h7), 0, 0, cv.INTER_AREA)` then `cv.resize(small, roi, new cv.Size(w, h), 0, 0, cv.INTER_NEAREST)`.
- Blur: `cv.GaussianBlur(src, dst, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT)`. `k` must be odd.
- `cv.equalizeHist(gray, gray)` works in place on 8-bit single-channel images.
- `cv.rectangle(mat, p1, p2, new cv.Scalar(r, g, b, a), thickness)`.
