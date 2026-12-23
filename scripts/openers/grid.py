"""Cuts a 4 by 4 contact sheet of photos into square tiles and lays them out as a mosaic.
   python3 scripts/openers/grid.py sheet.jpeg homedepot|autotrader out.png
   Then soften it with soften.py. A tile is a number (0 to 15, reading order); `at` is where
   its subject sits across the photo, 0 to 1, so the crop keeps it."""
import sys
from PIL import Image

TILE = 300
SETS = {
    "homedepot": {
        "at": [0.5, 0.5, 0.55, 0.5, 0.45, 0.45, 0.5, 0.35, 0.5, 0.55, 0.45, 0.5, 0.5, 0.52, 0.55, 0.62],
        # Twelve across, five down. What shows is the first two columns, the last three and
        # the gap between the phones (column 5), from the second row down.
        "rows": [
            [13, 7, 5, 8, 11, 10, 4, 9, 3, 12, 2, 15],
            [0, 2, 8, 12, 9, 10, 13, 5, 11, 4, 10, 9],
            [15, 1, 7, 3, 9, 14, 2, 0, 8, 6, 3, 13],
            [6, 14, 4, 10, 0, 8, 11, 12, 5, 7, 12, 11],
            [3, 9, 13, 1, 5, 2, 7, 15, 10, 0, 14, 1],
        ],
    },
}

sheet = Image.open(sys.argv[1]).convert("RGB")
spec = SETS[sys.argv[2]]
w, h = sheet.width / 4, sheet.height / 4
tiles = []
for i in range(16):
    x, y = (i % 4) * w + 2, (i // 4) * h + 2
    side = h - 4
    x += max(0, min(w - 4 - side, spec["at"][i] * w - side / 2))
    tiles.append(sheet.crop((round(x), round(y), round(x + side), round(y + side))).resize((TILE, TILE), Image.LANCZOS))
out = Image.new("RGB", (TILE * len(spec["rows"][0]), TILE * len(spec["rows"])))
for r, row in enumerate(spec["rows"]):
    for c, i in enumerate(row):
        out.paste(tiles[i], (c * TILE, r * TILE))
out.save(sys.argv[3])
