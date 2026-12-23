import { type Exhibit, type Tour, type TourStop } from '../types/museum';

// Offline seed data — Dấu Việt (Bảo tàng Lịch sử Quốc gia Việt Nam)
// Chuẩn 5 bảng ERD: 30 hiện vật, 12 mô hình 3D (.glb thật), 4 tuyến tham quan, 23 điểm dừng
export const SEED_VERSION = '3';

export const SEED_EXHIBITS: Exhibit[] = [
  {
    "code": "EX-001",
    "title": "Trống đồng Ngọc Lũ",
    "room": "Phòng Văn hóa Đông Sơn",
    "theme": "Khảo cổ học",
    "description": "Bảo vật Quốc gia tiêu biểu bậc nhất của văn hóa Đông Sơn (thế kỷ III–II TCN), phát hiện tại Hà Nam năm 1893. Chính giữa mặt trống đúc nổi ngôi sao 14 cánh tượng trưng cho mặt trời, bao quanh là vòng hoa văn đàn chim Lạc bay ngược chiều kim đồng hồ, cảnh lễ hội cổ xưa và 4 quai dây thừng tinh xảo.",
    "imageKey": "ex_001.jpg",
    "audioKey": "ex_001.wav",
    "audioDurationSec": 25,
    "visitMinutes": 8,
    "has3dModel": true
  },
  {
    "code": "EX-002",
    "title": "Thạp đồng Đào Thịnh",
    "room": "Phòng Văn hóa Đông Sơn",
    "theme": "Khảo cổ học",
    "description": "Bảo vật Quốc gia văn hóa Đông Sơn (~2.500–2.000 năm), phát hiện tại Yên Bái năm 1960. Là chiếc thạp đồng lớn và nguyên vẹn bậc nhất, nắp nổi bật với 4 cặp tượng nam nữ giao hoan thể hiện tín ngưỡng phồn thực của cư dân lúa nước, thân khắc các đoàn thuyền chiến.",
    "imageKey": "ex_002.jpg",
    "audioKey": "ex_002.wav",
    "audioDurationSec": 21,
    "visitMinutes": 6,
    "has3dModel": false
  },
  {
    "code": "EX-003",
    "title": "Trống đồng Hoàng Hạ",
    "room": "Phòng Văn hóa Đông Sơn",
    "theme": "Khảo cổ học",
    "description": "Bảo vật Quốc gia văn hóa Đông Sơn (~2.500–2.000 năm), phát hiện tại Hà Nội năm 1937. Mặt trống đúc nổi ngôi sao 16 cánh rực rỡ cùng vòng 14 con chim Lạc sải cánh và hình ảnh nhà sàn mái cong, thể hiện trình độ đúc đồng bậc thầy của người Việt cổ.",
    "imageKey": "ex_003.jpg",
    "audioKey": "ex_003.wav",
    "audioDurationSec": 20,
    "visitMinutes": 6,
    "has3dModel": true
  },
  {
    "code": "EX-004",
    "title": "Mộ thuyền Việt Khê",
    "room": "Phòng Văn hóa Đông Sơn",
    "theme": "Lịch sử & Triều đại",
    "description": "Bảo vật Quốc gia (~2.400 năm), phát hiện tại Thủy Nguyên, Hải Phòng năm 1961. Là ngôi mộ thân cây khoét rỗng lớn nhất cùng hơn 100 đồ tùy táng bằng đồng, gốm, gỗ sơn, chứng minh sự phân hóa xã hội sâu sắc thời kỳ dựng nước sơ khai.",
    "imageKey": "ex_004.jpg",
    "audioKey": "ex_004.wav",
    "audioDurationSec": 20,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-005",
    "title": "Cây đèn đồng hình người quỳ (Lạch Trường)",
    "room": "Phòng Văn hóa Đông Sơn",
    "theme": "Nghệ thuật truyền thống",
    "description": "Bảo vật Quốc gia thế kỷ I–III, phát hiện tại Lạch Trường, Thanh Hóa. Cây đèn tạo dáng người quỳ hai tay nâng đĩa đèn, trên nhánh trang trí tượng nhạc công mềm mại, kết hợp hài hòa giữa công năng chiếu sáng và điêu khắc tượng tròn.",
    "imageKey": "ex_005.jpg",
    "audioKey": "ex_005.wav",
    "audioDurationSec": 19,
    "visitMinutes": 6,
    "has3dModel": false
  },
  {
    "code": "EX-006",
    "title": "Tượng đồng hai người cõng nhau thổi khèn",
    "room": "Phòng Văn hóa Đông Sơn",
    "theme": "Nghệ thuật truyền thống",
    "description": "Bảo vật Quốc gia độc bản văn hóa Đông Sơn, phát hiện tại Làng Vạc (Nghệ An), mô tả sống động tư thế một người cõng trên lưng người bạn đang thổi khèn bầu, khẳng định đời sống âm nhạc, lễ hội sôi nổi của người Việt cổ.",
    "imageKey": "ex_006.jpg",
    "audioKey": "ex_006.wav",
    "audioDurationSec": 18,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-007",
    "title": "Rìu đồng gót vuông khắc cảnh săn bắn",
    "room": "Phòng Văn hóa Đông Sơn",
    "theme": "Khảo cổ học",
    "description": "Hiện vật tiêu biểu thuộc sưu tập công cụ – vũ khí văn hóa Đông Sơn (thế kỷ V–I TCN). Lưỡi rìu xòe cân xứng, trên thân khắc nổi hình chó săn và hươu chạy sinh động.",
    "imageKey": "ex_007.jpg",
    "audioKey": "ex_007.wav",
    "audioDurationSec": 18,
    "visitMinutes": 5,
    "has3dModel": false
  },
  {
    "code": "EX-008",
    "title": "Bia Võ Cạnh",
    "room": "Phòng Văn hóa Champa & Óc Eo",
    "theme": "Khảo cổ học",
    "description": "Bảo vật Quốc gia thế kỷ III–IV, phát hiện tại Nha Trang, Khánh Hòa — là tấm bia chữ Phạn (Sanskrit) cổ nhất Việt Nam và Đông Nam Á, ghi chép về dòng dõi hoàng gia cổ đại và đức hạnh bố thí của nhà vua.",
    "imageKey": "ex_008.jpg",
    "audioKey": "ex_008.wav",
    "audioDurationSec": 18,
    "visitMinutes": 7,
    "has3dModel": true
  },
  {
    "code": "EX-009",
    "title": "Tượng đồng Nữ thần Durga",
    "room": "Phòng Văn hóa Champa & Óc Eo",
    "theme": "Nghệ thuật truyền thống",
    "description": "Bảo vật Quốc gia văn hóa Champa thế kỷ VII, đúc bằng đồng nguyên khối cao gần 2 mét. Hình tượng nữ thần 4 tay uy nghiêm, tỷ lệ cân đối, thể hiện sự giao thoa rực rỡ giữa văn hóa Ấn Độ cổ đại và bản sắc Champa.",
    "imageKey": "ex_009.jpg",
    "audioKey": "ex_009.wav",
    "audioDurationSec": 21,
    "visitMinutes": 7,
    "has3dModel": true
  },
  {
    "code": "EX-010",
    "title": "Tượng Phật Đồng Dương bằng đồng",
    "room": "Phòng Văn hóa Champa & Óc Eo",
    "theme": "Nghệ thuật truyền thống",
    "description": "Kiệt tác điêu khắc Phật giáo Champa thế kỷ VIII–IX phát hiện tại Quảng Nam, mô tả Đức Phật đứng thuyết pháp với khuôn mặt điềm tĩnh, đôi chân mày giao nhau đặc trưng và nếp áo cà sa rủ mềm mại.",
    "imageKey": "ex_010.jpg",
    "audioKey": "ex_010.wav",
    "audioDurationSec": 16,
    "visitMinutes": 6,
    "has3dModel": true
  },
  {
    "code": "EX-011",
    "title": "Tượng thần Vishnu bằng đá (Óc Eo)",
    "room": "Phòng Văn hóa Champa & Óc Eo",
    "theme": "Khảo cổ học",
    "description": "Hiện vật điêu khắc đá tiêu biểu của vương quốc Phù Nam – văn hóa Óc Eo (thế kỷ V–VI). Thần Vishnu đội mũ trụ cao, bốn tay cầm các pháp khí truyền thống như bánh xe pháp luân và tù và ốc.",
    "imageKey": "ex_011.jpg",
    "audioKey": "ex_011.wav",
    "audioDurationSec": 21,
    "visitMinutes": 6,
    "has3dModel": true
  },
  {
    "code": "EX-012",
    "title": "Sưu tập lá vàng chạm hình thần Óc Eo",
    "room": "Phòng Văn hóa Champa & Óc Eo",
    "theme": "Khảo cổ học",
    "description": "Những mảnh vàng dát mỏng thế kỷ IV–VI chạm khắc tinh vi hình hoa sen, thần linh và linh vật chôn trong các hố thiêng đền tháp Óc Eo, minh chứng cho kỹ thuật kim hoàn bậc thầy vùng Nam Bộ cổ.",
    "imageKey": "ex_012.jpg",
    "audioKey": "ex_012.wav",
    "audioDurationSec": 18,
    "visitMinutes": 5,
    "has3dModel": false
  },
  {
    "code": "EX-013",
    "title": "Bình gốm hoa lam vẽ thiên nga (thời Lê sơ)",
    "room": "Phòng Lý – Trần – Lê – Mạc",
    "theme": "Nghệ thuật truyền thống",
    "description": "Bảo vật Quốc gia thế kỷ XV thuộc dòng gốm xuất khẩu Chu Đậu, phát hiện từ tàu đắm Cù Lao Chàm. Bình dáng củ tỏi phủ men trắng ngà, thân vẽ đôi thiên nga bơi giữa hồ sen bằng màu lam cô-ban điêu luyện.",
    "imageKey": "ex_013.jpg",
    "audioKey": "ex_013.wav",
    "audioDurationSec": 24,
    "visitMinutes": 7,
    "has3dModel": true
  },
  {
    "code": "EX-014",
    "title": "Thống gốm hoa nâu (thời Trần)",
    "room": "Phòng Lý – Trần – Lê – Mạc",
    "theme": "Nghệ thuật truyền thống",
    "description": "Bảo vật Quốc gia thế kỷ XIII–XIV tiêu biểu của dòng gốm hoa nâu thuần Việt thời Lý – Trần. Thống dáng vạm vỡ, trang trí băng hoa sen cách điệu và chiến sĩ cầm giáo, mộc đắp nổi tô men nâu sắt khỏe khoắn.",
    "imageKey": "ex_014.jpg",
    "audioKey": "ex_014.wav",
    "audioDurationSec": 20,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-015",
    "title": "Bia điện Nam Giao (thời Lê Trung Hưng)",
    "room": "Phòng Lý – Trần – Lê – Mạc",
    "theme": "Nghệ thuật truyền thống",
    "description": "Bảo vật Quốc gia dựng năm 1679 trên khối đá xanh nguyên tấm, ghi lịch sử xây dựng và nghi lễ tế trời đất tại đàn Nam Giao Thăng Long, chạm nổi lưỡng long chầu nhật công phu.",
    "imageKey": "ex_015.jpg",
    "audioKey": "ex_015.wav",
    "audioDurationSec": 20,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-016",
    "title": "Chuông Vân Bản (thời Trần)",
    "room": "Phòng Lý – Trần – Lê – Mạc",
    "theme": "Khảo cổ học",
    "description": "Bảo vật Quốc gia thế kỷ XIII–XIV trục vớt từ vùng biển Đồ Sơn, Hải Phòng. Quai chuông đúc đôi rồng uốn lượn đặc trưng thời Trần, thân có 4 ô chữ Hán và 6 núm gõ hình hoa sen nở.",
    "imageKey": "ex_016.jpg",
    "audioKey": "ex_016.wav",
    "audioDurationSec": 24,
    "visitMinutes": 7,
    "has3dModel": true
  },
  {
    "code": "EX-017",
    "title": "Ấn đồng \"Môn hạ sảnh ấn\" (thời Trần)",
    "room": "Phòng Lý – Trần – Lê – Mạc",
    "theme": "Lịch sử & Triều đại",
    "description": "Bảo vật Quốc gia đúc năm 1377 — chiếc ấn quan hành chính bằng đồng có niên đại sớm nhất còn nguyên vẹn của nhà nước phong kiến Đại Việt, minh chứng tổ chức bộ máy triều đình thời Trần.",
    "imageKey": "ex_017.jpg",
    "audioKey": "ex_017.wav",
    "audioDurationSec": 17,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-018",
    "title": "Đầu phượng & lá đề đất nung thời Lý",
    "room": "Phòng Lý – Trần – Lê – Mạc",
    "theme": "Nghệ thuật truyền thống",
    "description": "Chi tiết trang trí kiến trúc cung điện Thăng Long thế kỷ XI–XIII bằng đất nung đỏ mịn với hình tượng chim phượng ngậm ngọc và rồng uốn lượn trong lá đề bồ đề tinh tế.",
    "imageKey": "ex_018.jpg",
    "audioKey": "ex_018.wav",
    "audioDurationSec": 20,
    "visitMinutes": 5,
    "has3dModel": false
  },
  {
    "code": "EX-019",
    "title": "Chân đèn gốm men lam xám (thời Mạc)",
    "room": "Phòng Lý – Trần – Lê – Mạc",
    "theme": "Nghệ thuật truyền thống",
    "description": "Tác phẩm gốm thờ tiêu biểu thế kỷ XVI thời Mạc (lò Nam Sách), cấu trúc nhiều tầng ghép khớp kết hợp men trắng ngà, men lam xám và đắp nổi rồng do nghệ nhân Đặng Huyền Thông chế tác.",
    "imageKey": "ex_019.jpg",
    "audioKey": "ex_019.wav",
    "audioDurationSec": 22,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-020",
    "title": "Ấn vàng \"Đại Việt Quốc Nguyễn chúa Vĩnh trấn chi bảo\"",
    "room": "Phòng Tây Sơn – Triều Nguyễn",
    "theme": "Lịch sử & Triều đại",
    "description": "Bảo vật Quốc gia đúc bằng vàng ròng năm 1709 đời Chúa Nguyễn Phúc Chu, trở thành bảo ấn truyền quốc với quai ấn hình sư tử oai phong, biểu trưng quyền uy mở mang bờ cõi phương Nam.",
    "imageKey": "ex_020.jpg",
    "audioKey": "ex_020.wav",
    "audioDurationSec": 18,
    "visitMinutes": 8,
    "has3dModel": false
  },
  {
    "code": "EX-021",
    "title": "Trống đồng Cảnh Thịnh (thời Tây Sơn)",
    "room": "Phòng Tây Sơn – Triều Nguyễn",
    "theme": "Lịch sử & Triều đại",
    "description": "Bảo vật Quốc gia đúc năm Cảnh Thịnh thứ 8 (1800) dưới triều Tây Sơn, chiếc trống đồng hiếm hoi có minh văn chữ Hán ghi rõ niên đại, kế thừa truyền thống Đông Sơn hòa quyện hoa văn rồng mây thế kỷ XVIII.",
    "imageKey": "ex_021.jpg",
    "audioKey": "ex_021.wav",
    "audioDurationSec": 19,
    "visitMinutes": 7,
    "has3dModel": true
  },
  {
    "code": "EX-022",
    "title": "Kim sách Đế hệ thi (triều Nguyễn)",
    "room": "Phòng Tây Sơn – Triều Nguyễn",
    "theme": "Lịch sử & Triều đại",
    "description": "Bảo vật Quốc gia bằng vàng ròng năm 1823 đời vua Minh Mạng, gồm nhiều lá vàng khắc bài thơ Đế hệ thi 20 chữ ngự chế dùng đặt tên đệm cho các thế hệ hoàng tộc nhà Nguyễn.",
    "imageKey": "ex_022.jpg",
    "audioKey": "ex_022.wav",
    "audioDurationSec": 19,
    "visitMinutes": 8,
    "has3dModel": false
  },
  {
    "code": "EX-023",
    "title": "Ấn vàng \"Sắc mệnh chi bảo\"",
    "room": "Phòng Tây Sơn – Triều Nguyễn",
    "theme": "Lịch sử & Triều đại",
    "description": "Bảo vật Quốc gia đúc năm 1827 đời vua Minh Mạng, nặng hơn 8 kg vàng ròng, chuyên dùng đóng trên các sắc phong thần, sắc phong quan lại và văn kiện trọng đại của hoàng đế.",
    "imageKey": "ex_023.jpg",
    "audioKey": "ex_023.wav",
    "audioDurationSec": 20,
    "visitMinutes": 8,
    "has3dModel": true
  },
  {
    "code": "EX-024",
    "title": "Ấn ngọc \"Đại Nam thụ thiên vĩnh mệnh truyền quốc tỷ\"",
    "room": "Phòng Tây Sơn – Triều Nguyễn",
    "theme": "Lịch sử & Triều đại",
    "description": "Bảo vật Quốc gia điêu khắc năm 1847 đời vua Thiệu Trị từ khối ngọc bích quý với núm hình rồng cuộn sắc sảo, biểu trưng thiên mệnh và tính chính thống của triều đình Đại Nam.",
    "imageKey": "ex_024.jpg",
    "audioKey": "ex_024.wav",
    "audioDurationSec": 21,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-025",
    "title": "Đồ ngự dụng sứ ký kiểu thời Nguyễn",
    "room": "Phòng Tây Sơn – Triều Nguyễn",
    "theme": "Nghệ thuật truyền thống",
    "description": "Sưu tập bát, đĩa, chén trà sứ men trắng vẽ lam thế kỷ XIX do triều đình Nguyễn đặt chế tác riêng mang phong cảnh, thơ ca Việt Nam và đề chữ \"Nội Phủ\" hay niên hiệu các đời vua.",
    "imageKey": "ex_025.jpg",
    "audioKey": "ex_025.wav",
    "audioDurationSec": 20,
    "visitMinutes": 6,
    "has3dModel": true
  },
  {
    "code": "EX-026",
    "title": "Tác phẩm \"Đường Kách mệnh\" (1927)",
    "room": "Phòng Lịch sử Cận – Hiện đại",
    "theme": "Lịch sử Cận – Hiện đại",
    "description": "Bảo vật Quốc gia — bản in gốc năm 1927 tập hợp các bài giảng của lãnh tụ Nguyễn Ái Quốc tại Quảng Châu (1925–1927), đặt nền móng lý luận đầu tiên cho con đường giải phóng dân tộc.",
    "imageKey": "ex_026.jpg",
    "audioKey": "ex_026.wav",
    "audioDurationSec": 18,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-027",
    "title": "Tác phẩm \"Ngục trung nhật ký\" (Nhật ký trong tù)",
    "room": "Phòng Lịch sử Cận – Hiện đại",
    "theme": "Lịch sử Cận – Hiện đại",
    "description": "Bảo vật Quốc gia — cuốn sổ tay gốc ghi 133 bài thơ chữ Hán bằng bút tích Chủ tịch Hồ Chí Minh giai đoạn 1942–1943 tại Quảng Tây, thể hiện ý chí kiên cường và tinh thần lạc quan cách mạng.",
    "imageKey": "ex_027.jpg",
    "audioKey": "ex_027.wav",
    "audioDurationSec": 22,
    "visitMinutes": 8,
    "has3dModel": false
  },
  {
    "code": "EX-028",
    "title": "Bản thảo \"Lời kêu gọi toàn quốc kháng chiến\"",
    "room": "Phòng Lịch sử Cận – Hiện đại",
    "theme": "Lịch sử Cận – Hiện đại",
    "description": "Bảo vật Quốc gia — bản viết tay gốc ngày 19/12/1946 của Chủ tịch Hồ Chí Minh với lời hiệu triệu bất hủ \"Chúng ta thà hy sinh tất cả, chứ nhất định không chịu mất nước, nhất định không chịu làm nô lệ\".",
    "imageKey": "ex_028.jpg",
    "audioKey": "ex_028.wav",
    "audioDurationSec": 19,
    "visitMinutes": 7,
    "has3dModel": false
  },
  {
    "code": "EX-029",
    "title": "Tượng chân dung Chủ tịch Hồ Chí Minh (1946)",
    "room": "Phòng Lịch sử Cận – Hiện đại",
    "theme": "Lịch sử Cận – Hiện đại",
    "description": "Bảo vật Quốc gia do nữ điêu khắc gia Nguyễn Thị Kim trực tiếp nặn mẫu tại Bắc Bộ Phủ năm 1946 ngay sau Cách mạng Tháng Tám, khắc họa chân thực phong thái gần gũi của Bác Hồ.",
    "imageKey": "ex_029.jpg",
    "audioKey": "ex_029.wav",
    "audioDurationSec": 19,
    "visitMinutes": 6,
    "has3dModel": true
  },
  {
    "code": "EX-030",
    "title": "Sổ vàng Trường Nguyễn Ái Quốc (1949–1950)",
    "room": "Phòng Lịch sử Cận – Hiện đại",
    "theme": "Lịch sử Cận – Hiện đại",
    "description": "Bảo vật Quốc gia lưu giữ bút tích huấn thị quý giá của Chủ tịch Hồ Chí Minh và các nhà lãnh đạo cách mạng trong thời kỳ kháng chiến chống Pháp tại chiến khu Việt Bắc.",
    "imageKey": "ex_030.jpg",
    "audioKey": "ex_030.wav",
    "audioDurationSec": 19,
    "visitMinutes": 7,
    "has3dModel": false
  }
];

export const SEED_TOURS: Tour[] = [
  {
    "id": "TOUR-01",
    "title": "Dấu ấn Văn minh Sông Hồng & Dựng nước",
    "theme": "Khảo cổ học & Đông Sơn",
    "description": "Hành trình khám phá 6 Bảo vật Quốc gia đặc sắc nhất thời đại Văn hóa Đông Sơn — từ Trống đồng Ngọc Lũ, Thạp đồng Đào Thịnh đến nghệ thuật tượng tròn cổ đại.",
    "estimatedMinutes": 40,
    "coverImageKey": "tour_01.jpg"
  },
  {
    "id": "TOUR-02",
    "title": "Tinh hoa Nghệ thuật Gốm, Đá & Điêu khắc Cổ",
    "theme": "Nghệ thuật truyền thống",
    "description": "Hành trình chiêm ngưỡng đỉnh cao điêu khắc Champa, bia đá cổ và các dòng gốm men ngà, hoa nâu, hoa lam lừng danh thời Lý – Trần – Lê – Mạc.",
    "estimatedMinutes": 42,
    "coverImageKey": "tour_02.jpg"
  },
  {
    "id": "TOUR-03",
    "title": "Bảo vật Hoàng cung & Quyền uy các Triều đại",
    "theme": "Lịch sử & Triều đại",
    "description": "Khám phá bộ sưu tập bảo ấn bằng đồng, vàng ròng, ngọc quý, Kim sách và trống đồng minh văn của các triều đại Trần, Tây Sơn và triều Nguyễn.",
    "estimatedMinutes": 45,
    "coverImageKey": "tour_03.jpg"
  },
  {
    "id": "TOUR-04",
    "title": "Hành trình Lịch sử Cách mạng Việt Nam",
    "theme": "Lịch sử Cận – Hiện đại",
    "description": "Ngược dòng lịch sử thế kỷ XX qua 5 Bảo vật Quốc gia gắn liền với Chủ tịch Hồ Chí Minh — từ Đường Kách mệnh, Nhật ký trong tù đến Lời kêu gọi toàn quốc kháng chiến.",
    "estimatedMinutes": 35,
    "coverImageKey": "tour_04.jpg"
  }
];

export const SEED_TOUR_STOPS: TourStop[] = [
  {
    "tourId": "TOUR-01",
    "exhibitCode": "EX-001",
    "stopOrder": 1
  },
  {
    "tourId": "TOUR-01",
    "exhibitCode": "EX-002",
    "stopOrder": 2
  },
  {
    "tourId": "TOUR-01",
    "exhibitCode": "EX-003",
    "stopOrder": 3
  },
  {
    "tourId": "TOUR-01",
    "exhibitCode": "EX-004",
    "stopOrder": 4
  },
  {
    "tourId": "TOUR-01",
    "exhibitCode": "EX-005",
    "stopOrder": 5
  },
  {
    "tourId": "TOUR-01",
    "exhibitCode": "EX-006",
    "stopOrder": 6
  },
  {
    "tourId": "TOUR-02",
    "exhibitCode": "EX-008",
    "stopOrder": 1
  },
  {
    "tourId": "TOUR-02",
    "exhibitCode": "EX-009",
    "stopOrder": 2
  },
  {
    "tourId": "TOUR-02",
    "exhibitCode": "EX-013",
    "stopOrder": 3
  },
  {
    "tourId": "TOUR-02",
    "exhibitCode": "EX-014",
    "stopOrder": 4
  },
  {
    "tourId": "TOUR-02",
    "exhibitCode": "EX-015",
    "stopOrder": 5
  },
  {
    "tourId": "TOUR-02",
    "exhibitCode": "EX-019",
    "stopOrder": 6
  },
  {
    "tourId": "TOUR-03",
    "exhibitCode": "EX-017",
    "stopOrder": 1
  },
  {
    "tourId": "TOUR-03",
    "exhibitCode": "EX-020",
    "stopOrder": 2
  },
  {
    "tourId": "TOUR-03",
    "exhibitCode": "EX-021",
    "stopOrder": 3
  },
  {
    "tourId": "TOUR-03",
    "exhibitCode": "EX-022",
    "stopOrder": 4
  },
  {
    "tourId": "TOUR-03",
    "exhibitCode": "EX-023",
    "stopOrder": 5
  },
  {
    "tourId": "TOUR-03",
    "exhibitCode": "EX-024",
    "stopOrder": 6
  },
  {
    "tourId": "TOUR-04",
    "exhibitCode": "EX-026",
    "stopOrder": 1
  },
  {
    "tourId": "TOUR-04",
    "exhibitCode": "EX-027",
    "stopOrder": 2
  },
  {
    "tourId": "TOUR-04",
    "exhibitCode": "EX-028",
    "stopOrder": 3
  },
  {
    "tourId": "TOUR-04",
    "exhibitCode": "EX-029",
    "stopOrder": 4
  },
  {
    "tourId": "TOUR-04",
    "exhibitCode": "EX-030",
    "stopOrder": 5
  }
];
