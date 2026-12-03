#!/bin/sh
# Worked example: check the live site serves the right headers.
SITE=${1:-https://cvfinal-peekguard.netlify.app}
curl -sI "$SITE/vendor/opencv/opencv.js" | grep -i -E "content-type|cache-control"
curl -sI "$SITE/vendor/opencv/haarcascade_frontalface_default.xml" | grep -i content-type
curl -sI "$SITE/" | grep -i permissions-policy
