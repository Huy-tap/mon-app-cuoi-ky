import pathlib
from PIL import Image

ux = pathlib.Path(r"C:\Users\PC1\Downloads\ux-ui")
out = pathlib.Path(r"C:\Users\PC1\.gemini\antigravity\scratch\dau-viet-museum\assets\branding")
out.mkdir(parents=True, exist_ok=True)

crops = [
    ("12 - Phòng Đông Sơn.png", "room_dong_son_hero.jpg", 0.0, 0.112, 1.0, 0.365),
    ("15 - Tuyến Nghệ thuật và di sản.png", "tour_02_hero.jpg", 0.0, 0.105, 1.0, 0.325),
    ("16 - Tuyến Văn minh Sông Hồng.png", "tour_01_hero.jpg", 0.0, 0.115, 1.0, 0.455),
]

for src, dst, x1, y1, x2, y2 in crops:
    im = Image.open(ux / src).convert("RGB")
    w, h = im.size
    c = im.crop((int(w * x1), int(h * y1), int(w * x2), int(h * y2)))
    c.save(out / dst, format="JPEG", quality=88, optimize=True)
    print(dst, c.size, round((out / dst).stat().st_size / 1024, 1), "KB")
