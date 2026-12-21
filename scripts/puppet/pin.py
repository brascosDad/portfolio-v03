"""Renders public/hero/desk/pin.webp: a Phillips pan-head screw on a washer, lit like
machined steel, with a tight contact shadow and a soft one.
Run from the repo root: python3 scripts/puppet/pin.py"""
import numpy as np, cv2


def sprite(R0=42.0, S=3, out_pad=0.55):
    wr = R0 * 1.42                       # washer radius
    size = int(np.ceil(wr * 2 * (1 + out_pad * 0.5)))
    N = size * S
    y, x = np.mgrid[0:N, 0:N].astype(np.float32)
    c = N / 2
    x = (x - c) / S; y = (y - c) / S
    r = np.hypot(x, y)

    # --- heights, in the same units as x and y ---
    tw = 0.10 * R0                                            # washer thickness
    bev = 0.06 * R0
    hw = np.clip((wr - r) / bev, 0, 1) * tw                   # washer, bevelled outer edge
    # pan head: low flat dome with a rounded shoulder
    hh_top = tw + 0.36 * R0
    t = np.clip(r / R0, 0, 1)
    shoulder = np.sqrt(np.clip(1 - ((t - 0.72) / 0.28).clip(0, 1) ** 2, 0, 1))
    dome = 1 - 0.10 * t ** 2
    hh = tw + 0.36 * R0 * shoulder * dome
    # Phillips recess: four tapered wings and a centre cone, deep, with steep walls
    rot = np.radians(22)
    u = x * np.cos(rot) + y * np.sin(rot)
    v = -x * np.sin(rot) + y * np.cos(rot)
    def wing(a, b):
        a = np.abs(a); b = np.abs(b)
        L = 0.66 * R0                                         # wing reach
        half = 0.16 * R0 * (1 - 0.55 * np.clip(a / L, 0, 1))   # wing narrows outward
        inside = (a < L) & (b < half)
        depth = 0.42 * R0 * (1 - np.clip(a / L, 0, 1)) ** 0.8 + 0.06 * R0
        wall = np.clip((half - b) / (0.025 * R0), 0, 1)       # steep side walls
        return np.where(inside, depth * wall, 0)
    cone = np.clip(1 - r / (0.30 * R0), 0, 1) * 0.50 * R0
    recess = np.maximum(np.maximum(wing(u, v), wing(v, u)), cone)
    head = r < R0
    h = np.where(head, hh - recess, hw)

    # --- shading ---
    gy, gx = np.gradient(h)
    gx *= S; gy *= S
    n = np.dstack([-gx, -gy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    refl = 2 * n[..., 2:3] * n
    refl[..., 2] -= 1
    # studio: a big softbox up-left, a dim fill, dark floor
    box = np.clip(1 - np.hypot(refl[..., 0] + 0.45, refl[..., 1] + 0.55) / 0.55, 0, 1) ** 1.5
    sky = np.clip(0.55 - 0.5 * refl[..., 1], 0, 1)
    env = 0.22 + 0.55 * sky + 1.0 * box
    L = np.array([-0.45, -0.6, 0.66]); L /= np.linalg.norm(L)
    Hv = L + np.array([0, 0, 1.0]); Hv /= np.linalg.norm(Hv)
    spec = np.clip(n @ Hv, 0, 1) ** 140
    diff = np.clip(n @ L, 0, 1)
    # ambient occlusion: how far below its surroundings a point sits
    surround = cv2.GaussianBlur(h, (0, 0), 0.10 * R0 * S)
    ao = np.clip(1 - (surround - h) / (0.16 * R0), 0.12, 1)
    rng = np.random.default_rng(2)
    grain = cv2.GaussianBlur(rng.normal(0, 1, (N, N)).astype(np.float32), (0, 0), S * 0.3) * 0.03
    rings = np.where(head, 0, 0.035 * np.sin(r * 9.0))         # turned washer face
    base = np.where(head, 1.15, 1.05)
    col = (base * (0.25 * diff + 0.75 * env) + 0.9 * spec + grain + rings) * ao
    # recess floor goes properly dark
    col *= 1 - 0.55 * np.clip(recess / (0.35 * R0), 0, 1)
    # head's shadow on the washer
    col *= 1 - np.clip(1 - (r - R0) / (0.10 * R0), 0, 1) * (~head) * 0.55
    col = np.clip(col, 0, 1)
    rgb = np.dstack([col * 0.99, col, col * 1.02])
    a = np.clip((wr - r) * S / 1.5 + 0.5, 0, 1)
    img = np.dstack([np.clip(rgb, 0, 1), a])
    img = cv2.resize(img.astype(np.float32), (size, size), interpolation=cv2.INTER_AREA)

    # --- shadows on the wood under it: tight contact plus a soft spread ---
    sh = np.zeros((size, size), np.float32)
    cxp = size / 2
    cv2.circle(sh, (int(cxp + 0.04 * R0), int(cxp + 0.08 * R0)), int(wr), 1, -1, cv2.LINE_AA)
    contact = cv2.GaussianBlur(sh, (0, 0), 0.035 * R0) * 0.55
    soft = cv2.GaussianBlur(np.roll(sh, int(0.12 * R0), axis=0), (0, 0), 0.16 * R0) * 0.35
    shadow = np.clip(contact + soft, 0, 0.8)
    A = img[..., 3:4]
    out = np.zeros_like(img)
    out[..., 3:4] = A + shadow[..., None] * (1 - A)
    out[..., :3] = img[..., :3] * A / np.maximum(out[..., 3:4], 1e-4)
    return (np.clip(out, 0, 1) * 255).astype(np.uint8)


if __name__ == "__main__":
    from PIL import Image
    Image.fromarray(sprite()).save("public/hero/desk/pin.webp", lossless=True)
