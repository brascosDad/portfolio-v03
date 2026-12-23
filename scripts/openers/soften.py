"""Turns a mosaic or a photo into an opening's background: out of focus, a little darker.
   python3 scripts/openers/soften.py in.png public/images/openers/name-scene.webp [blur=3] [width=1600]
   The blur is a camera's: a disc, in linear light. It needs opencv-python and Pillow."""
import sys
import cv2
import numpy as np
from PIL import Image

src, dst = sys.argv[1:3]
r = int(sys.argv[3]) if len(sys.argv) > 3 else 3
width = int(sys.argv[4]) if len(sys.argv) > 4 else 1600
im = cv2.imread(src)
im = cv2.resize(im, (width, round(im.shape[0] * width / im.shape[1])), interpolation=cv2.INTER_AREA)
light = (im.astype(np.float32) / 255) ** 2.2
light *= 1 + 2 * np.clip(light.max(2, keepdims=True) - 0.75, 0, 1)  # bright spots bloom
disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)).astype(np.float32)
disc = cv2.GaussianBlur(disc, (0, 0), r * 0.12)
out = np.clip(cv2.filter2D(light, -1, disc / disc.sum(), borderType=cv2.BORDER_REFLECT), 0, 1) ** (1 / 2.2) * 255 * 0.86
grain = np.random.default_rng(3).normal(0, 1.6, out.shape[:2])[..., None]  # so smooth areas don't band
Image.fromarray(np.clip(out + grain, 0, 255).astype("uint8")[..., ::-1]).save(dst, quality=84, method=6)
