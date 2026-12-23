import pathlib
from PIL import Image

ux = pathlib.Path(r"C:\Users\PC1\Downloads\ux-ui")
out = pathlib.Path(r"C:\Users\PC1\.gemini\antigravity\scratch\dau-viet-museum\assets\branding")
out.mkdir(parents=True, exist_ok=True)

# 1. Screen 07 hero: Museum exhibition hall (y=11%..43%)
im7 = Image.open(ux / "07 - Hướng dẫn tham quan.png").convert("RGB")
w, h = im7.size
c7 = im7.crop((0, int(h * 0.112), w, int(h * 0.43)))
c7.save(out / "guide_hall_hero.jpg", format="JPEG", quality=88, optimize=True)
print("guide_hall_hero.jpg", c7.size, round((out / "guide_hall_hero.jpg").stat().st_size / 1024, 1), "KB")

# 2. Screen 10 hero: Headphones + wave banner (inside card margins x=4%..96%, y=11.5%..41%)
im10 = Image.open(ux / "10 - Cài đặt thuyết minh.png").convert("RGB")
w, h = im10.size
c10 = im10.crop((int(w * 0.042), int(h * 0.118), int(w * 0.958), int(h * 0.408)))
c10.save(out / "audio_banner_hero.jpg", format="JPEG", quality=88, optimize=True)
print("audio_banner_hero.jpg", c10.size, round((out / "audio_banner_hero.jpg").stat().st_size / 1024, 1), "KB")

# 3. Screen 11 room card right-side artworks (zero text, right 62% of each card)
im11 = Image.open(ux / "11 - Danh sách phòng trưng bày.png").convert("RGB")
w, h = im11.size
room_crops = [
    ("room_dong_son.jpg", 0.36, 0.195, 0.96, 0.378),
    ("room_trieu_dai.jpg", 0.36, 0.395, 0.96, 0.578),
    ("room_thu_cong.jpg", 0.36, 0.595, 0.96, 0.778),
]
for fname, x1, y1, x2, y2 in room_crops:
    crop = im11.crop((int(w * x1), int(h * y1), int(w * x2), int(h * y2)))
    crop.save(out / fname, format="JPEG", quality=88, optimize=True)
    print(fname, crop.size, round((out / fname).stat().st_size / 1024, 1), "KB")
