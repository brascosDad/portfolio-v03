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
import os
HERE = os.path.dirname(os.path.abspath(__file__))

# Photo px; about 2 screen px at the hero's size. 0 = no wood rim: the pieces read
# from their shadows and pins alone. PLY_RIM=3.2 brings the wood edge back.
RIM = float(os.environ.get("PLY_RIM", 0))
SHOULDER, SHOULDER_R = (118, 585), 108  # the cap's edge runs along the crease in my sleeve  # the pin, in the middle of the rounded top of my arm
ELBOW, ELBOW_R = (200, 815), 72  # the pin, in the middle of my arm at the elbow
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
    if RIM <= 0:
        return piece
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


def strip(img):
    """Take off the photo's white paper-cutout border; the wood is the edge now."""
    solid = (img[..., 3] > 128).astype(np.uint8)
    inside = cv2.distanceTransform(solid, cv2.DIST_L2, 5)
    border = (inside < 16) & (img[..., :3].min(2) >= 248)
    out = img.copy()
    out[..., 3] = np.where(border, 0, img[..., 3])
    return out


base = strip(rgba("base"))
left = strip(place(rgba("left-arm"), 430, 270))
fore = {}
for v in VARIANTS:
    whole_arm = place(rgba(f"right-arm-{v}"), 150, 600)
    fore[v] = strip(whole_arm)
    # The new hands never had a paper border: stripping one ate into the bright fingertips
    if v in ("empty", "cup"):
        fore[v][..., 3] = np.where(xx > 600, whole_arm[..., 3], fore[v][..., 3])

# The new hands were shot crisper and harder than the café photo: soften them to match.
for v in ["empty", "cup"]:
    f = fore[v]
    hand = np.clip((xx - 520) / 70, 0, 1)[..., None]
    soft = cv2.GaussianBlur(f[..., :3], (0, 0), 1.1)
    mean = soft.mean()
    soft = (soft - mean) * 0.88 + mean + 6
    f[..., :3] = f[..., :3] * (1 - hand) + soft * hand
body = over(left, base)
rest = over(fore["marker"], body)

# The chair: its own piece, cut along where it meets me like a jigsaw piece, so the
# orange shell and the dark of the seat inside it mate up to my body.
orange = ((base[..., 0] - base[..., 1] > 50) & (base[..., 3] > 128)).astype(np.uint8)
dark = ((base[..., :3].max(2) < 38) & (base[..., 3] > 128) & (fore["marker"][..., 3] < 60)).astype(np.uint8)
both = np.maximum(orange, dark)
n, lab = cv2.connectedComponents(both)
touching = set(np.unique(lab[(cv2.dilate(orange, np.ones((9, 9), np.uint8)) > 0) & (both > 0)])) - {0}
chair = np.isin(lab, list(touching)).astype(np.uint8)
k15 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
chair = cv2.morphologyEx(cv2.morphologyEx(chair, cv2.MORPH_CLOSE, k15), cv2.MORPH_OPEN, k15)
chair = (cv2.GaussianBlur(chair.astype(np.float32), (0, 0), 7) > 0.5).astype(np.float32)
me = 1 - chair  # everything that isn't the chair

# Right upper arm: a rounded top at the shoulder with the pin in the middle of it,
# the sleeve and the arm's inside edge against my side, and a rounded end at the
# elbow that the forearm lies over.
CREASE, POINT = (253, 765), (165, 885)
# The top is a round cap centred on the shoulder pin, so the sleeve above it stays on
# my body and nothing comes to a point.
upper_outline = poly([(150, 500), (185, 545), (200, 585), (235, 685), (253, 765),
                      (190, 868), (168, 860), (150, 842), (130, 790), (100, 720), (80, 717), (55, 700),
                      (35, 640), (28, 585)])
arm = np.maximum(upper_outline, (fore["marker"][..., 3] > 128).astype(np.float32))
upper = np.maximum(upper_outline, disk(SHOULDER, SHOULDER_R) * (yy > SHOULDER[1] - SHOULDER_R)) * (1 - side(CREASE, POINT))
upper = np.maximum(upper, disk(ELBOW, ELBOW_R - 6) * arm)
# A few pixels inside my outline, so it doesn't carry the photo's old white cutout edge
# or a notch of the chair's shadow at my back, which swung out like a thorn
inside = cv2.erode(((body[..., 3] > 128) * me > 0.5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
upper = smooth(upper * (body[..., 3] / 255) * me * inside)
r_up = rest.copy()
r_up[..., 3] = upper * 255

# Right forearm: on top of the upper arm, its near end rounded around the elbow pin.
# A disc turning about its own centre covers the same ground, so the upper arm's
# end never shows from under it.
pieces_f = {}
for v in VARIANTS:
    f = over(fore[v], body)
    reach_ = np.maximum(side(CREASE, POINT) * (fore[v][..., 3] / 255), disk(ELBOW, ELBOW_R) * arm)
    # Opened wide so no spike of the rough outline is left hanging off the elbow
    whole = (reach_ * (f[..., 3] / 255) * me > 0.5).astype(np.uint8)
    m = cv2.morphologyEx(whole, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
    # Rounded off (thin slivers and steps along the outline go) and pulled in a little,
    # so no dark edge of the photo comes with it
    m = (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 5) > 0.5).astype(np.uint8)
    m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    # Only the arm, up to the wrist: the hand keeps its exact outline, or the pen, which is
    # thin, gets rounded away with the slivers
    m = np.where(xx < 450, m, whole).astype(np.uint8)
    f[..., 3] = smooth(m.astype(np.float32)) * 255
    pieces_f[v] = mount(f)

# Left forearm: hinges at the elbow, its rounded end over the upper arm.
lf = left.copy()
toward = np.array([800.0, 660.0]) - LEFT_ELBOW
cut = ((xx - LEFT_ELBOW[0]) * toward[0] + (yy - LEFT_ELBOW[1]) * toward[1] > 0).astype(np.float32)
lf[..., 3] = smooth(left[..., 3] / 255 * np.maximum(cut, disk(LEFT_ELBOW, 44))) * 255

# Torso: me with my left upper arm in place (it doesn't move, so it isn't cut), minus
# my right upper arm, whose spot is filled in for the sliver that shows when it swings.
l_up = left.copy()
l_up[..., 3] *= 1 - cut
torso = over(l_up, base)
# Under my right forearm, the photo has only a rough patch where the arm was taken
# out; fill it from the shirt and notebook around it, for when I lift my arm to drink.
# Only the shirt needs it; the notebook under my hand is already whole.
hole = ((upper > 0.05) | ((fore["marker"][..., 3] > 128) & (xx < 490))).astype(np.uint8)
hole = np.maximum(hole, cv2.dilate(hole * (xx < 490).astype(np.uint8), np.ones((20, 1), np.uint8), anchor=(0, 0)))
hole = cv2.dilate(hole, np.ones((7, 7), np.uint8))
# Fill from the shirt around it (not the notebook), soft as an out-of-focus patch,
# with a heathered grain like the shirt's.
valid = (1 - hole).astype(np.float32) * (torso[..., 3] > 200) * (xx < 480) * me
# Shading from the shirt around the hole: fine where there's shirt close by, broader
# further in, blended by how much shirt each scale saw, so there are no contour lines.
acc = np.zeros_like(torso[..., :3]); wsum = np.zeros((H, W, 1), np.float32)
for sigma in (10, 24, 60, 140):
    num = cv2.GaussianBlur(torso[..., :3] * valid[..., None], (0, 0), sigma)
    den = cv2.GaussianBlur(valid, (0, 0), sigma)[..., None]
    w = den ** 2 * (0.02 if sigma == 140 else 1)
    acc += num / np.maximum(den, 1e-4) * w
    wsum += w
filled = acc / np.maximum(wsum, 1e-6)
# The smooth fill gives the shading; the shirt's own weave, lifted from my chest and
# tiled, goes on top so it reads as cloth, not a smudge.
# A heather made to measure, no tiles: fine grain as strong as the shirt's, with the
# odd light fleck, so nothing repeats and no button or seam gets copied.
chest = torso[460:560, 300:370, :3].mean(2)
amount = float((chest - cv2.GaussianBlur(chest, (0, 0), 5)).std())
g1 = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 0.9)
flecks = cv2.GaussianBlur((rng.random((H, W)) > 0.985).astype(np.float32), (0, 0), 0.7)
weave = g1 / g1.std() * amount * 0.32 + flecks / max(flecks.max(), 1e-6) * amount * 0.7
filled = filled + weave[..., None]
# Right under the edge of each moving piece the photo stays as it was, so at rest
# there's no seam, and a small swing shows a sliver of the same photo, not a patch.
forearm = ((fore["marker"][..., 3] > 128) & (xx < 490)).astype(np.uint8)
# The photo has my forearm's shadow on my lap just below it: fill that too, or it shows
# as a dark band when the arm lifts.
shadow_band = cv2.dilate(forearm, np.ones((18, 1), np.uint8), anchor=(0, 0))
pieces_now = ((upper > 0.5) | (forearm > 0)).astype(np.uint8)
core = np.maximum(pieces_now, shadow_band)  # right to the edge: a kept sliver of photo showed as a line
blend = np.clip(cv2.GaussianBlur(core.astype(np.float32), (0, 0), 1.2) * 1.6 - 0.3, 0, 1)[..., None]
# Across my stomach, above the forearm, the gap is filled with the real shirt: the rows
# just above the arm, mirrored down into it, so the folds and grain carry on with no
# edge. Elsewhere (under the arm, in shadow) the made-up fill is fine.
photo = torso[..., :3].copy()
mirror = filled.copy()
use = np.zeros((H, W), np.float32)
for x in range(250, 490):
    col = forearm[:, x]
    rows = np.nonzero(col)[0]
    if not len(rows):
        continue
    top = rows[0]
    ys = np.arange(max(0, top - 12), min(H, rows[-1] + 22))
    d = ys - (top - 12)
    bounce = np.where(d % 220 < 110, d % 220, 220 - d % 220)  # mirror back and forth: no smeared rows
    src = np.clip(top - 13 - bounce, 0, H - 1)
    mirror[ys, x] = photo[src, x]
    use[ys, x] = 1
use = cv2.GaussianBlur(use, (0, 0), 3)[..., None]
# Here the whole gap is filled, the arm's old edge included, and the bottom fades softly
# into my lap.
band = np.zeros((H, W), np.uint8)
band[:, 250:490] = 1
edge = cv2.dilate(forearm, np.ones((25, 9), np.uint8)) * band
blend = np.maximum(blend, cv2.GaussianBlur(edge.astype(np.float32), (0, 0), 1.5)[..., None])
filled = filled * (1 - use) + mirror * use
torso[..., :3] = torso[..., :3] * (1 - blend) + filled * blend
# Around the elbow screw, and everywhere under the forearm, the original image.
under_fore = cv2.GaussianBlur((cv2.dilate(forearm, np.ones((31, 9), np.uint8)) * (xx < 490)).astype(np.float32), (0, 0), 3)[..., None]
# Ernest, later (Dec 21): nothing under the forearm but the original image.
torso[..., :3] = torso[..., :3] * (1 - under_fore) + photo * under_fore
elbow_zone = cv2.GaussianBlur(disk(ELBOW, 62).astype(np.float32), (0, 0), 6)[..., None]
torso[..., :3] = torso[..., :3] * (1 - elbow_zone) + photo * elbow_zone
# The clean plate (Dec 21): Ernest had Nano Banana paint the original café photo with my
# right arm removed. Lined up on my face and shirt, with its tones matched to this photo,
# it gives the real shirt and lap under the whole right arm. Not its sleeve, though,
# which hangs empty: the sleeve area keeps what's above.
plate_src = cv2.imread(os.path.join(HERE, "source", "clean-plate.jpg"), cv2.IMREAD_GRAYSCALE)
if plate_src is not None:
    gray = photo.mean(2)
    k1, d1 = (sift := cv2.SIFT_create(6000)).detectAndCompute(gray.clip(0, 255).astype(np.uint8), ((torso[..., 3] > 200) & (yy < 560)).astype(np.uint8) * 255)
    k2, d2 = sift.detectAndCompute(plate_src, None)
    good = [m for m, n2 in cv2.BFMatcher().knnMatch(d1, d2, k=2) if m.distance < 0.7 * n2.distance]
    M, _ = cv2.estimateAffinePartial2D(np.float32([k2[m.trainIdx].pt for m in good]), np.float32([k1[m.queryIdx].pt for m in good]), method=cv2.RANSAC, ransacReprojThreshold=3)
    plate = cv2.warpAffine(plate_src, M, (W, H), flags=cv2.INTER_CUBIC).astype(np.float32)
    # Match its tones to this photo on the shirt they share
    shared = (torso[..., 3] > 200) & (yy > 430) & (yy < 640) & (xx > 220) & (xx < 480)
    slope, offset = np.polyfit(plate[shared], gray[shared], 1)
    plate = plate * slope + offset
    sleeve = (upper > 0.05) & (yy < 700)
    under_arm = ((hole > 0) | (cv2.dilate(forearm, np.ones((31, 9), np.uint8)) * (xx < 490) > 0)) & ~sleeve
    w = np.clip(cv2.GaussianBlur(under_arm.astype(np.float32), (0, 0), 12) * 1.4, 0, 1)[..., None]  # wide, so the sleeve area fades in
    torso[..., :3] = torso[..., :3] * (1 - w) + plate[..., None] * w
# Drop stray specks from the cut-out
n, lab, stats, _ = cv2.connectedComponentsWithStats((torso[..., 3] > 128).astype(np.uint8))
keep = np.isin(lab, [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 2000])
torso[..., 3] *= keep

whole = torso.copy()  # before the chair is cut out, for when there's no rim to show the seam
chair_piece = torso.copy()
chair_piece[..., 3] = smooth(torso[..., 3] / 255 * chair) * 255
torso[..., 3] = smooth(torso[..., 3] / 255 * me) * 255
save(over(mount(torso), mount(chair_piece)) if RIM > 0 else whole, "torso", [0, 0, W, H])
save(mount(r_up), "r-upper")
save(mount(lf), "l-fore")
allf = np.max([p[..., 3] for p in pieces_f.values()], axis=0)
ys, xs = np.nonzero(allf > 2)
fbox = [int(xs.min()) - 1, int(ys.min()) - 1, int(xs.max() - xs.min()) + 3, int(ys.max() - ys.min()) + 3]
for v, p in pieces_f.items():
    save(p, f"r-fore-{v}", fbox)
print(json.dumps({k: v for k, v in boxes.items() if not k.startswith("r-fore-") or k == "r-fore-marker"}))
