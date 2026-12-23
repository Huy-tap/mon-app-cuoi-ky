import pathlib
from PIL import Image

ux = pathlib.Path(r"C:\Users\PC1\Downloads\ux-ui")
out = pathlib.Path(r"C:\Users\PC1\.gemini\antigravity\scratch\dau-viet-museum\assets\branding")
out.mkdir(parents=True, exist_ok=True)

for src_name, dst_name, y1_pct, y2_pct in [
    ("02 - Chọn tuyến tham quan.png", "onboarding_02_tour.jpg", 0.128, 0.645),
    ("03 - Khám phá hiện vật 3D.png", "onboarding_03_3d.jpg", 0.128, 0.645),
    ("04 - Tham quan ngoại tuyến.png", "onboarding_04_offline.jpg", 0.128, 0.645),
]:
    im = Image.open(ux / src_name).convert("RGB")
    w, h = im.size
    crop = im.crop((0, int(h * y1_pct), w, int(h * y2_pct)))
    crop.save(out / dst_name, format="JPEG", quality=88, optimize=True)
    print(dst_name, crop.size, round((out / dst_name).stat().st_size / 1024, 1), "KB")

# Extract clean drum texture from right side of featured tour card in Screen 05 (no text)
im5 = Image.open(ux / "05 - Trang chủ.png").convert("RGB")
w5, h5 = im5.size
banner = im5.crop((int(w5 * 0.42), int(h5 * 0.562), int(w5 * 0.962), int(h5 * 0.701)))
banner.save(out / "tour_banner_dong_son.jpg", format="JPEG", quality=88, optimize=True)
print("tour_banner_dong_son.jpg", banner.size, round((out / "tour_banner_dong_son.jpg").stat().st_size / 1024, 1), "KB")
