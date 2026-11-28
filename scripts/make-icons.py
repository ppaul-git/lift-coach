"""Generate PWA icons (a stylised dumbbell on a dark rounded tile) into public/."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public"
OUT.mkdir(exist_ok=True)
BG = (11, 13, 16)
ACCENT = (163, 230, 53)  # lime-400


def draw(size: int, maskable: bool) -> Image.Image:
    s = 4  # supersample
    W = size * s
    img = Image.new("RGB", (W, W), BG)
    d = ImageDraw.Draw(img)
    scale = 0.62 if maskable else 0.78  # maskable keeps content in the safe circle
    cx = cy = W / 2
    span = W * scale
    bar_h = span * 0.09
    d.rounded_rectangle([cx - span * 0.36, cy - bar_h / 2, cx + span * 0.36, cy + bar_h / 2], radius=bar_h / 2, fill=ACCENT)
    for side in (-1, 1):
        for i, (off, h, w) in enumerate([(0.30, 0.62, 0.11), (0.43, 0.44, 0.09)]):
            x = cx + side * span * off
            d.rounded_rectangle([x - span * w / 2, cy - span * h / 2, x + span * w / 2, cy + span * h / 2], radius=span * 0.03, fill=ACCENT)
    return img.resize((size, size), Image.LANCZOS)


draw(192, False).save(OUT / "icon-192.png")
draw(512, False).save(OUT / "icon-512.png")
draw(512, True).save(OUT / "icon-512-maskable.png")
draw(180, False).save(OUT / "apple-touch-icon.png")
(OUT / "icon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0b0d10"/>'
    '<g fill="#a3e635"><rect x="22" y="46.5" width="56" height="7" rx="3.5"/>'
    '<rect x="21" y="26" width="9" height="48" rx="2.5"/><rect x="70" y="26" width="9" height="48" rx="2.5"/>'
    '<rect x="12" y="33" width="7" height="34" rx="2.5"/><rect x="81" y="33" width="7" height="34" rx="2.5"/></g></svg>',
    encoding="utf-8",
)
print("icons written to", OUT)
