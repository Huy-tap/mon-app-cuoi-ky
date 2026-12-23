import io
import json
import pathlib
import shutil
import struct
import wave
from PIL import Image

DOWNLOADS = pathlib.Path(r"C:\Users\PC1\Downloads")
PROJECT = pathlib.Path(r"C:\Users\PC1\.gemini\antigravity\scratch\dau-viet-museum")

IMG_SRC = DOWNLOADS / "Anh_hien_vat_ex_001-030"
AUDIO_SRC = DOWNLOADS / "audios"
MODEL_SRC = DOWNLOADS / "model-3d"

IMG_DST = PROJECT / "assets" / "images"
AUDIO_DST = PROJECT / "assets" / "audios"
MODEL_DST = PROJECT / "assets" / "models"
BRAND_DST = PROJECT / "assets" / "branding"
VENDOR_DST = PROJECT / "assets" / "vendor"

for d in (IMG_DST, AUDIO_DST, MODEL_DST, BRAND_DST, VENDOR_DST):
    d.mkdir(parents=True, exist_ok=True)


def pad4(b: bytes, pad_byte: bytes = b"\x00") -> bytes:
    rem = len(b) % 4
    return b if rem == 0 else b + pad_byte * (4 - rem)


def optimize_glb(src_path: pathlib.Path, dst_path: pathlib.Path, max_dim: int = 512, jpeg_quality: int = 80):
    raw = src_path.read_bytes()
    magic, version, total_len = struct.unpack_from("<4sII", raw, 0)
    if magic != b"glTF":
        raise ValueError(f"Not a valid GLB: {src_path}")

    offset = 12
    json_len, _ = struct.unpack_from("<I4s", raw, offset)
    offset += 8
    gltf = json.loads(raw[offset : offset + json_len].decode("utf-8"))
    offset += json_len

    bin_len, _ = struct.unpack_from("<I4s", raw, offset)
    offset += 8
    bin_data = raw[offset : offset + bin_len]

    tris = sum(
        (gltf["accessors"][p["indices"]]["count"] // 3 if "indices" in p else 0)
        for m in gltf.get("meshes", [])
        for p in m.get("primitives", [])
    )

    buffer_views = gltf.get("bufferViews", [])
    images = gltf.get("images", [])
    img_bv_indices = {img["bufferView"]: i for i, img in enumerate(images) if "bufferView" in img}

    new_bin = bytearray()
    for bv_idx, bv in enumerate(buffer_views):
        bv_offset = bv.get("byteOffset", 0)
        bv_len = bv["byteLength"]
        chunk = bin_data[bv_offset : bv_offset + bv_len]

        if bv_idx in img_bv_indices:
            img_idx = img_bv_indices[bv_idx]
            try:
                im = Image.open(io.BytesIO(chunk))
                has_alpha = im.mode in ("RGBA", "LA") and (im.getextrema()[-1][0] < 250)
                if max(im.size) > max_dim:
                    im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
                buf = io.BytesIO()
                if has_alpha:
                    im.save(buf, format="PNG", optimize=True)
                    images[img_idx]["mimeType"] = "image/png"
                else:
                    im = im.convert("RGB")
                    im.save(buf, format="JPEG", quality=jpeg_quality, optimize=True)
                    images[img_idx]["mimeType"] = "image/jpeg"
                if len(buf.getvalue()) < len(chunk):
                    chunk = buf.getvalue()
            except Exception as e:
                print(f"  [warn] Could not re-encode texture in {src_path.name}: {e}")

        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        bv["byteOffset"] = len(new_bin)
        bv["byteLength"] = len(chunk)
        new_bin.extend(chunk)

    while len(new_bin) % 4 != 0:
        new_bin.append(0)

    if gltf.get("buffers"):
        gltf["buffers"][0]["byteLength"] = len(new_bin)

    new_json_bytes = pad4(json.dumps(gltf, separators=(",", ":")).encode("utf-8"), b" ")
    new_total_len = 12 + 8 + len(new_json_bytes) + 8 + len(new_bin)

    out = bytearray()
    out.extend(struct.pack("<4sII", b"glTF", version, new_total_len))
    out.extend(struct.pack("<I4s", len(new_json_bytes), b"JSON"))
    out.extend(new_json_bytes)
    out.extend(struct.pack("<I4s", len(new_bin), b"BIN\x00"))
    out.extend(new_bin)

    dst_path.write_bytes(out)
    return len(raw), len(out), tris


def sync_images():
    total_before = 0
    total_after = 0
    for i in range(1, 31):
        name = f"ex_{i:03d}.jpg"
        src = IMG_SRC / name
        dst = IMG_DST / name
        if not src.exists():
            print(f"[MISSING IMG] {name}")
            continue
        before = src.stat().st_size
        total_before += before
        im = Image.open(src)
        if im.mode != "RGB":
            im = im.convert("RGB")
        if max(im.size) > 1200 or before > 350_000:
            im.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
            im.save(dst, format="JPEG", quality=84, optimize=True)
        else:
            shutil.copy2(src, dst)
        total_after += dst.stat().st_size
    print(f"[IMAGES] 30 synced: {total_before/1024/1024:.2f} MB -> {total_after/1024/1024:.2f} MB")


def sync_audios():
    durations = {}
    total_size = 0
    for i in range(1, 31):
        code = f"EX-{i:03d}"
        name = f"ex_{i:03d}.wav"
        src = AUDIO_SRC / name
        dst = AUDIO_DST / name
        if not src.exists():
            print(f"[MISSING AUDIO] {name}")
            continue
        shutil.copy2(src, dst)
        total_size += dst.stat().st_size
        with wave.open(str(dst), "rb") as w:
            secs = round(w.getnframes() / float(w.getframerate()))
            durations[code] = max(1, secs)
    (PROJECT / "scripts" / "audio_durations.json").write_text(
        json.dumps(durations, indent=2), encoding="utf-8"
    )
    print(f"[AUDIOS] {len(durations)} synced: {total_size/1024/1024:.2f} MB")
    return durations


def sync_models():
    total_before = 0
    total_after = 0
    report = []
    for glb in sorted(MODEL_SRC.rglob("*.glb")):
        dst = MODEL_DST / glb.name
        b, a, tris = optimize_glb(glb, dst)
        total_before += b
        total_after += a
        report.append((glb.name, b / 1024 / 1024, a / 1024 / 1024, tris))
        print(f"  [3D] {glb.name}: {b/1024/1024:.2f} MB -> {a/1024/1024:.2f} MB ({tris:,} tris)")
    print(f"[MODELS] {len(report)} synced: {total_before/1024/1024:.2f} MB -> {total_after/1024/1024:.2f} MB")


if __name__ == "__main__":
    sync_images()
    sync_audios()
    sync_models()
