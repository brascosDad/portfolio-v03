"""Cut the café photo into plywood puppet pieces.

Run from the repo root:  python3 scripts/puppet/pieces.py
Writes public/hero/desk/{torso,r-upper,l-fore,r-fore-*}.webp and prints the boxes
that desk.tsx's PIECES needs.

Every piece is the photo mounted on 1/4" plywood, seen from straight above: the
wood shows as a thin, even rim all the way around (RIM photo pixels), with a darker
hairline where the ply's edge turns under. The joints are cut the way you'd cut a
real puppet: each one is an arc around its pin, so a piece can turn without a gap.
"""
import json

import cv2
import numpy as np
from PIL import Image

D = "public/hero/desk/"
W, H = 1023, 1100
RIM = 3.2  # photo px; about 2 screen px at the hero's size
SHOULDER = (100, 500)
ELBOW = (168, 795)  # the right elbow's pin, at the centre of the cut arc
LEFT_ELBOW = (630, 475)
VARIANTS = ["marker", "ballpoint", "highlighter", "pencil", "empty", "cup"]


def rgba(name):
    return np.array(Image.open(D + name + ".webp").convert("RGBA")).astype(np.float32)


def place(arr, x, y):
    out = np.zeros((H, W, 4), np.float32)
    h, w = arr.shape[:2]
    out[y : y + h, x : x + w] = arr[: H - y, : W - x]
    return out


def over(top, under):
    a = top[..., 3:4] / 255
    out = under.copy()
    out[..., :3] = top[..., :3] * a + under[..., :3] * (1 - a)
    out[..., 3] = np.maximum(top[..., 3], under[..., 3])
    return out


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def disk(c, r):
    return ((xx - c[0]) ** 2 + (yy - c[1]) ** 2 <= r * r).astype(np.float32)


def poly(points):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.int32(points)], 1)
    return m.astype(np.float32)


def side(a, b):
    """1 to the right of the line a→b (screen coords), 0 to the left."""
    return (((b[0] - a[0]) * (yy - a[1]) - (b[1] - a[1]) * (xx - a[0])) < 0).astype(np.float32)


def smooth(mask, r=2.5):
    """Round off jogs and stray wisps in a cut line."""
    m = (mask > 0.5).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, k), cv2.MORPH_CLOSE, k)
    return np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), r) - 0.5) * 3 + 0.5, 0, 1)


# The plywood: pale birch with fine grain running along the edge.
rng = np.random.default_rng(4)
grain = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), sigmaX=6, sigmaY=0.6)
grain = (grain - grain.mean()) / (grain.std() + 1e-6)
WOOD = np.stack([214 + 10 * grain, 178 + 9 * grain, 128 + 7 * grain], -1)
HAIR = np.array([120, 86, 52], np.float32)


def mount(piece):
    """Put the piece on its ply: an even rim of wood all the way around."""
    a = piece[..., 3] / 255
    solid = (a > 0.5).astype(np.uint8)
    dist = cv2.distanceTransform(1 - solid, cv2.DIST_L2, 5)
    rim = np.clip(RIM + 0.5 - dist, 0, 1)  # wood out to RIM px, anti-aliased
    hair = np.clip(1 - abs(dist - RIM + 0.4) / 0.9, 0, 1) * 0.55  # the ply turning under
    wood = WOOD * (1 - hair[..., None]) + HAIR * hair[..., None]
    out = np.zeros_like(piece)
    out[..., :3] = piece[..., :3] * a[..., None] + wood * (1 - a[..., None])
    out[..., 3] = np.maximum(a, rim) * 255
    return out


boxes = {}


def save(arr, name, box=None):
    if box is None:
        ys, xs = np.nonzero(arr[..., 3] > 2)
        box = [int(xs.min()) - 1, int(ys.min()) - 1, int(xs.max() - xs.min()) + 3, int(ys.max() - ys.min()) + 3]
    x, y, w, h = box
    Image.fromarray(np.clip(arr[y : y + h, x : x + w], 0, 255).astype(np.uint8)).save(D + name + ".webp", quality=90, method=6)
    boxes[name] = box
    return box


base = rgba("base")
left = place(rgba("left-arm"), 430, 270)
fore = {v: place(rgba(f"right-arm-{v}"), 150, 600) for v in VARIANTS}

# The new hands were shot crisper and harder than the café photo: soften them to match.
for v in ["empty", "cup"]:
    f = fore[v]
    hand = np.clip((xx - 520) / 70, 0, 1)[..., None]
    soft = cv2.GaussianBlur(f[..., :3], (0, 0), 1.1)
    mean = soft.mean()
    soft = (soft - mean) * 0.88 + mean + 6
    f[..., :3] = f[..., :3] * (1 - hand) + soft * hand
rest = over(fore["marker"], over(left, base))

# Right upper arm: the sleeve's seam at the top, the sleeve and the arm's inside
# edge against my side, and at the bottom an arc around the elbow pin that runs
# from the crease of the elbow to its point.
CREASE, POINT = (253, 765), (175, 885)
ARC = float(np.hypot(CREASE[0] - ELBOW[0], CREASE[1] - ELBOW[1]))
upper_outline = poly([(30, 415), (50, 430), (120, 490), (185, 545), (200, 585), (235, 685), (253, 765),
                      (ELBOW[0] + 60, ELBOW[1] + 60), (175, 885), (167, 880), (157, 850), (140, 807),
                      (123, 763), (100, 720), (80, 717), (55, 700), (35, 600), (20, 480)])
upper = np.minimum(upper_outline + disk(ELBOW, ARC) * (fore["marker"][..., 3] > 128), 1) * (rest[..., 3] / 255)
upper = smooth(upper)
r_up = rest.copy()
r_up[..., 3] = upper * 255

# Right forearm: the whole forearm, its near end tucked under the upper arm's arc.
under = np.maximum(disk(ELBOW, ARC - 6), side(CREASE, POINT))
fbox = None
pieces_f = {}
for v in VARIANTS:
    f = fore[v].copy()
    f[..., 3] = smooth(f[..., 3] / 255 * under) * 255
    pieces_f[v] = mount(f)

# Left forearm: hinges at the elbow, its rounded end over the upper arm.
lf = left.copy()
toward = np.array([800.0, 660.0]) - LEFT_ELBOW
cut = ((xx - LEFT_ELBOW[0]) * toward[0] + (yy - LEFT_ELBOW[1]) * toward[1] > 0).astype(np.float32)
lf[..., 3] = smooth(left[..., 3] / 255 * np.maximum(cut, disk(LEFT_ELBOW, 44))) * 255

# Torso: me with both upper arms' photo in place, minus the right upper arm, whose
# spot is filled in for the sliver that shows when the arm swings. The left upper
# arm stays part of me: it doesn't move, so there's nothing to cut.
# Under my right forearm, the photo has only a rough patch where the arm was taken
# out; fill it from the shirt and notebook around it, for when I lift my arm to drink.
l_up = left.copy()
l_up[..., 3] *= 1 - cut
torso = over(l_up, base)
# Only the shirt needs it; the notebook under my hand is already whole.
hole = ((upper > 0.05) | ((fore["marker"][..., 3] > 128) & (xx < 490))).astype(np.uint8)
hole = cv2.dilate(hole, np.ones((7, 7), np.uint8))
# Fill from the shirt around it (not the notebook), soft as an out-of-focus patch,
# with a heathered grain like the shirt's.
valid = (1 - hole).astype(np.float32) * (torso[..., 3] > 200) * (xx < 480)
filled = np.zeros_like(torso[..., :3])
for sigma in (60, 24, 10):
    num = cv2.GaussianBlur(torso[..., :3] * valid[..., None], (0, 0), sigma)
    den = cv2.GaussianBlur(valid, (0, 0), sigma)[..., None]
    filled = np.where(den > 0.03, num / np.maximum(den, 1e-4), filled)
filled += cv2.GaussianBlur(rng.normal(0, 9, (H, W)).astype(np.float32), (0, 0), 0.7)[..., None]
torso[..., :3] = np.where(hole[..., None] > 0, filled, torso[..., :3])
# Drop stray specks from the cut-out
n, lab, stats, _ = cv2.connectedComponentsWithStats((torso[..., 3] > 128).astype(np.uint8))
keep = np.isin(lab, [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 2000])
torso[..., 3] *= keep

save(mount(torso), "torso", [0, 0, W, H])
save(mount(r_up), "r-upper")
save(mount(lf), "l-fore")
allf = np.max([p[..., 3] for p in pieces_f.values()], axis=0)
ys, xs = np.nonzero(allf > 2)
fbox = [int(xs.min()) - 1, int(ys.min()) - 1, int(xs.max() - xs.min()) + 3, int(ys.max() - ys.min()) + 3]
for v, p in pieces_f.items():
    save(p, f"r-fore-{v}", fbox)
print(json.dumps({k: v for k, v in boxes.items() if not k.startswith("r-fore-") or k == "r-fore-marker"}))
