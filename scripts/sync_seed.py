import json
import pathlib
import re
import shutil

proj = pathlib.Path(r"C:\Users\PC1\.gemini\antigravity\scratch\dau-viet-museum")
src_hero = pathlib.Path(
    r"C:\Users\PC1\.gemini\antigravity\brain\c9616a2d-78d5-4b55-98e4-4902c2be4394\vietnam_museum_hero_bg_v2_1797989648527.jpg"
)
(proj / "assets" / "branding").mkdir(parents=True, exist_ok=True)
shutil.copy2(src_hero, proj / "assets" / "branding" / "hero_museum_welcome.jpg")

raw = pathlib.Path(
    r"C:\Users\PC1\.gemini\antigravity\scratch\museum-tour-guide\src\data\seedData.ts"
).read_text(encoding="utf-8")
durations = json.loads((proj / "scripts" / "audio_durations.json").read_text(encoding="utf-8"))
models_3d = {
    f"EX-{int(p.stem.split('_')[1]):03d}" for p in (proj / "assets" / "models").glob("*.glb")
}

m_ex = re.search(r"export const SEED_EXHIBITS = (\[[\s\S]*?\])\s*(?:as const)?;", raw)
m_tours = re.search(r"export const SEED_TOURS = (\[[\s\S]*?\])\s*(?:as const)?;", raw)
if not m_ex or not m_tours:
    raise RuntimeError("Could not parse SEED_EXHIBITS or SEED_TOURS")

exhibits = json.loads(m_ex.group(1))
for ex in exhibits:
    code = ex["code"]
    ex["audioKey"] = ex["audioKey"].replace(".mp3", ".wav")
    ex["audioDurationSec"] = durations.get(code, ex["audioDurationSec"])
    ex["has3dModel"] = code in models_3d

tours_raw = json.loads(m_tours.group(1))
tours = []
tour_stops = []
for t in tours_raw:
    stop_codes = t.pop("stopCodes", [])
    tours.append(t)
    for idx, code in enumerate(stop_codes, start=1):
        tour_stops.append({"tourId": t["id"], "exhibitCode": code, "stopOrder": idx})

out_ts = f"""import {{ type Exhibit, type Tour, type TourStop }} from '../types/museum';

// Offline seed data — Dấu Việt (Bảo tàng Lịch sử Quốc gia Việt Nam)
// Chuẩn 5 bảng ERD: {len(exhibits)} hiện vật, {len(models_3d)} mô hình 3D, {len(tours)} tuyến tham quan, {len(tour_stops)} điểm dừng
export const SEED_VERSION = '2';

export const SEED_EXHIBITS: Exhibit[] = {json.dumps(exhibits, ensure_ascii=False, indent=2)};

export const SEED_TOURS: Tour[] = {json.dumps(tours, ensure_ascii=False, indent=2)};

export const SEED_TOUR_STOPS: TourStop[] = {json.dumps(tour_stops, ensure_ascii=False, indent=2)};
"""

(proj / "src" / "data").mkdir(parents=True, exist_ok=True)
(proj / "src" / "data" / "seedData.ts").write_text(out_ts, encoding="utf-8")
print(
    f"Synced hero + seedData.ts: {len(exhibits)} exhibits, {len(models_3d)} 3D models, {len(tours)} tours, {len(tour_stops)} stops."
)
