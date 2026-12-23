import pathlib
from PIL import Image

ux = pathlib.Path(r"C:\Users\PC1\Downloads\ux-ui")
out = pathlib.Path(r"C:\Users\PC1\.gemini\antigravity\scratch\dau-viet-museum\assets\branding")
out.mkdir(parents=True, exist_ok=True)

im19 = Image.open(ux / "19 - Bắt đầu tham quan.png").convert("RGB")
w, h = im19.size
c19 = im19.crop((0, int(h * 0.11), w, int(h * 0.545)))
c19.save(out / "start_tour_hero.jpg", format="JPEG", quality=88, optimize=True)
print("start_tour_hero.jpg", c19.size, round((out / "start_tour_hero.jpg").stat().st_size / 1024, 1), "KB")
