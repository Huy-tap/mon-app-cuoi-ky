# Dấu Việt — Ứng dụng Hướng dẫn Tham quan Bảo tàng Lịch sử Quốc gia Việt Nam

> **Đề tài 20 (Nhóm 15)** — Interactive Museum Tour Guide (React Native + TypeScript + Expo SDK 58 + SQLite 100% Offline)

## Điểm nổi bật
- **100% Ngoại tuyến (Offline-first):** Toàn bộ 30 hiện vật, 4 tuyến tham quan, 30 ảnh thực tế, 30 file thuyết minh giọng đọc `.wav`, 12 mô hình 3D `.glb` và cơ sở dữ liệu SQLite (5 bảng) đều được đóng gói sẵn trong ứng dụng.
- **Đa nền tảng Android & iOS:** Chạy chung một mã nguồn React Native + TypeScript + Expo.
- **Trải nghiệm tương tác đầy đủ (57 màn hình):**
  - 4 tuyến tham quan theo chủ đề & bản đồ 3D Isometric 5 phòng trưng bày.
  - Tìm kiếm không phân biệt dấu tiếng Việt kết hợp lọc theo 5 Phòng & 4 Chủ đề.
  - Quét mã QR trực tiếp bằng Camera (`MUSEUM:EX-001`..`EX-030`) + bàn phím nhập mã thủ công + cảnh báo hiện vật ngoài tuyến (không cộng sai tiến độ tuyến).
  - **Single Audio Manager (`expo-audio`):** Phát thuyết minh `.wav`, tua sóng âm, chỉnh tốc độ (`0,75×` – `1,5×`), tự dừng bài cũ khi chuyển hiện vật, kèm trình phát thu nhỏ (Mini Player).
  - **Trình xem 3D xoay 360° (`Three.js` offline):** Tích hợp 12 mô hình `.glb` thật với các điểm chú thích (Hotspots) tương tác.
  - Lưu trữ độc lập trạng thái **Yêu thích** và **Đã xem** bền vững qua SQLite.

---

## Cách 1: Chạy ngay file `.apk` có sẵn trên máy ảo Android Studio / điện thoại Android (Không cần cài Node.js)

File cài đặt 100% offline được nén gọn sẵn ngay trong dự án tại:
```text
release/dau-viet-museum-apk.zip
```

1. Giải nén file `release/dau-viet-museum-apk.zip` để lấy `dau-viet-museum.apk`.
2. Mở máy ảo **Android Studio** (Emulator) hoặc kết nối điện thoại Android.
3. **Kéo thả trực tiếp file `dau-viet-museum.apk`** vào màn hình máy ảo Android Studio (hoặc chạy lệnh `adb install dau-viet-museum.apk`).
4. Có thể **bật Chế độ máy bay / tắt Wi-Fi** trên máy ảo và mở ứng dụng **Dấu Việt** để kiểm thử hoạt động 100% ngoại tuyến.

---

## Cách 2: Chạy từ mã nguồn (Development — Android & iOS)

Yêu cầu: **Node.js >= 18**.

```bash
npm install
npx expo start
```

- Nhấn phím **`a`** để mở trên máy ảo Android Studio.
- Hoặc dùng ứng dụng **Expo Go** trên iPhone / Android để quét mã QR (nếu khác mạng Wi-Fi, chạy `npx expo start --tunnel`).

---

## Cấu trúc thư mục chính
```text
dau-viet-museum/
├── release/                 # File .apk đóng gói sẵn chạy ngay 100% offline
├── assets/
│   ├── images/              # 30 ảnh hiện vật (ex_001.jpg -> ex_030.jpg)
│   ├── audios/              # 30 file thuyết minh tiếng Việt (ex_001.wav -> ex_030.wav)
│   ├── models/              # 12 mô hình 3D .glb đã tối ưu dung lượng
│   ├── branding/            # Hình minh họa & bản đồ 3D Isometric 5 phòng
│   └── vendor/              # Three.js + GLTFLoader + OrbitControls đóng gói offline
├── src/
│   ├── db/                  # SQLite schema (5 bảng chuẩn ERD), seed, queries, preferences
│   ├── data/                # Dữ liệu khởi tạo 30 hiện vật, 4 tuyến, 23 điểm dừng & hotspots 3D
│   ├── services/            # Single Audio Manager (expo-audio) & trình dựng WebGL 3D
│   ├── components/          # Logo Trống đồng, BottomTabBar, MiniAudioPlayer, SubHeader...
│   ├── screens/             # Toàn bộ 57 màn hình chức năng
│   └── navigation/          # Điều hướng toàn ứng dụng
├── app.json
├── eas.json
└── package.json
```
