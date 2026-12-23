/**
 * Offline 3D Model Registry (.glb) & Curated Interactive Hotspots (Screens 38–42).
 * Strictly matches the 12 exhibits with has_3d_model = 1 in SQLite:
 * EX-001, EX-003, EX-008, EX-009, EX-010, EX-011, EX-013, EX-016, EX-021, EX-023, EX-025, EX-029.
 */

export interface ModelHotspot {
  id: string;
  number: number;
  title: string;
  description: string;
  /** Normalized 3D position relative to model bounding box (-0.5..0.5) */
  nx: number;
  ny: number;
  nz: number;
  /** Target camera orbit position in model-normalized units when focused */
  camX: number;
  camY: number;
  camZ: number;
  /** Fractional position (0..1) inside the exhibit's narration audio */
  audioSeekRatio: number;
}

export const THREE_BUNDLE_ASSET = require('../../assets/vendor/three-bundle.txt');

export const EXHIBIT_3D_MODELS: Record<string, number> = {
  'EX-001': require('../../assets/models/ex_001.glb'),
  'EX-003': require('../../assets/models/ex_003.glb'),
  'EX-008': require('../../assets/models/ex_008.glb'),
  'EX-009': require('../../assets/models/ex_009.glb'),
  'EX-010': require('../../assets/models/ex_010.glb'),
  'EX-011': require('../../assets/models/ex_011.glb'),
  'EX-013': require('../../assets/models/ex_013.glb'),
  'EX-016': require('../../assets/models/ex_016.glb'),
  'EX-021': require('../../assets/models/ex_021.glb'),
  'EX-023': require('../../assets/models/ex_023.glb'),
  'EX-025': require('../../assets/models/ex_025.glb'),
  'EX-029': require('../../assets/models/ex_029.glb'),
};

export function hasReal3dModel(code: string): boolean {
  return Boolean(EXHIBIT_3D_MODELS[code.toUpperCase()]);
}

const EXHIBIT_HOTSPOTS: Record<string, ModelHotspot[]> = {
  'EX-001': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Ngôi sao 14 cánh',
      description:
        'Giữa mặt trống là hình mặt trời với 14 tia tỏa ra xung quanh, biểu tượng thiêng liêng của cư dân Đông Sơn.',
      nx: 0,
      ny: 0.48,
      nz: 0.02,
      camX: 0,
      camY: 2.35,
      camZ: 0.95,
      audioSeekRatio: 0.22,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Hoa văn chim Lạc',
      description:
        'Những con chim mỏ dài, cánh rộng bay ngược chiều kim đồng hồ quanh mặt trống, biểu trưng cho khát vọng vươn xa.',
      nx: 0.34,
      ny: 0.45,
      nz: 0.24,
      camX: 1.55,
      camY: 1.45,
      camZ: 1.45,
      audioSeekRatio: 0.52,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Quai trống hình dây thừng',
      description:
        'Những đường gân xoắn trên quai đồng gợi hình ảnh các sợi dây thừng bện chặt vào nhau đầy tinh xảo.',
      nx: -0.45,
      ny: 0.08,
      nz: 0.18,
      camX: -1.95,
      camY: 0.45,
      camZ: 1.25,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-003': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Ngôi sao 16 cánh',
      description:
        'Tâm mặt trống Hoàng Hạ đúc nổi ngôi sao 16 cánh mảnh mai, tỏa sáng giữa các vành hoa văn hình học.',
      nx: 0,
      ny: 0.48,
      nz: 0.02,
      camX: 0,
      camY: 2.35,
      camZ: 0.95,
      audioSeekRatio: 0.18,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Vành 14 chim Lạc bay',
      description:
        'Vòng trang trí gồm 14 con chim Lạc sải cánh kết hợp hình ảnh nhà sàn mái cong và sinh hoạt lễ hội.',
      nx: 0.32,
      ny: 0.44,
      nz: 0.22,
      camX: 1.5,
      camY: 1.4,
      camZ: 1.5,
      audioSeekRatio: 0.5,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Tang trống & quai kép',
      description:
        'Tang trống phình tròn cân đối cùng hệ thống quai kép đúc liền khối thể hiện kỹ nghệ luyện kim bậc thầy.',
      nx: 0.44,
      ny: 0.06,
      nz: 0.16,
      camX: 1.9,
      camY: 0.5,
      camZ: 1.3,
      audioSeekRatio: 0.76,
    },
  ],
  'EX-008': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Khối đá hoa cương nguyên khối',
      description:
        'Bia Võ Cạnh được tạc từ đá granit tự nhiên cao lớn, đứng vững suốt gần hai thiên niên kỷ.',
      nx: 0,
      ny: 0.36,
      nz: 0.18,
      camX: 0,
      camY: 0.85,
      camZ: 2.25,
      audioSeekRatio: 0.12,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Minh văn chữ Phạn cổ nhất',
      description:
        'Mặt bia khắc văn bản chữ Sanskrit cổ nhất Đông Nam Á, ghi lại dòng dõi vương triều cổ đại.',
      nx: 0.04,
      ny: 0.04,
      nz: 0.28,
      camX: 0.4,
      camY: 0.2,
      camZ: 1.95,
      audioSeekRatio: 0.48,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Phần chân bia chôn đế',
      description:
        'Chân bia đẽo thô chắc chắn giúp cố định tấm bia vững chãi tại di tích cổ Nha Trang.',
      nx: 0,
      ny: -0.34,
      nz: 0.2,
      camX: -0.9,
      camY: -0.3,
      camZ: 2.0,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-009': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Khuôn mặt & mũ miện uy nghi',
      description:
        'Tượng Nữ thần Durga mang vẻ đẹp thanh thoát, đội mũ miện cao đặc trưng nghệ thuật điêu khắc Champa thế kỷ VII.',
      nx: 0,
      ny: 0.38,
      nz: 0.15,
      camX: 0,
      camY: 1.0,
      camZ: 1.9,
      audioSeekRatio: 0.15,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Tạo hình bốn cánh tay thần linh',
      description:
        'Bốn cánh tay vươn cân đối biểu trưng cho sức mạnh bảo hộ và quyền năng siêu nhiên trong Ấn Độ giáo.',
      nx: 0.26,
      ny: 0.08,
      nz: 0.14,
      camX: 1.4,
      camY: 0.4,
      camZ: 1.8,
      audioSeekRatio: 0.5,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Trang phục Sampot ôm dáng',
      description:
        'Nếp váy Sampot mềm mại ôm sát cơ thể, minh chứng kỹ thuật đúc đồng rỗng đỉnh cao của người Champa.',
      nx: 0,
      ny: -0.25,
      nz: 0.18,
      camX: -1.1,
      camY: -0.2,
      camZ: 2.0,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-010': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Đỉnh nhục kế & tóc xoắn ốc',
      description:
        'Tượng Phật Đồng Dương có đỉnh nhục kế nhô cao và mái tóc xoắn ốc đặc trưng phong cách Amaravati.',
      nx: 0,
      ny: 0.4,
      nz: 0.14,
      camX: 0,
      camY: 1.1,
      camZ: 1.85,
      audioSeekRatio: 0.16,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Áo cà sa xếp nếp mềm mại',
      description:
        'Các nếp áo cà sa rủ tự nhiên dọc thân tượng tạo chiều sâu ánh sáng tinh tế trên bề mặt đồng cổ.',
      nx: 0.16,
      ny: 0.04,
      nz: 0.18,
      camX: 1.25,
      camY: 0.35,
      camZ: 1.85,
      audioSeekRatio: 0.52,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Tư thế đứng trang nghiêm',
      description:
        'Thân tượng đứng thẳng cân đối, thể hiện sự giao thoa rực rỡ giữa Phật giáo Ấn Độ và bản sắc Champa.',
      nx: 0,
      ny: -0.32,
      nz: 0.16,
      camX: -1.1,
      camY: -0.25,
      camZ: 2.05,
      audioSeekRatio: 0.8,
    },
  ],
  'EX-011': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Đầu thần bốn mặt linh thiêng',
      description:
        'Khối tượng khắc họa hình tượng thần linh trong văn hóa Óc Eo với đường nét điêu khắc mềm mại.',
      nx: 0,
      ny: 0.36,
      nz: 0.18,
      camX: 0,
      camY: 0.95,
      camZ: 1.9,
      audioSeekRatio: 0.16,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Kỹ nghệ chạm khắc đá cổ',
      description:
        'Bề mặt đá được mài nhẵn và tạo khối hài hòa, phản ánh đời sống tín ngưỡng hưng thịnh vùng Nam Bộ xưa.',
      nx: 0.24,
      ny: 0.02,
      nz: 0.2,
      camX: 1.45,
      camY: 0.35,
      camZ: 1.8,
      audioSeekRatio: 0.5,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Phần bệ đỡ vững chãi',
      description:
        'Đế tượng tạo khối vuông vắn chắc chắn, đặt trang trọng trong đền tháp văn hóa Óc Eo cổ đại.',
      nx: 0,
      ny: -0.34,
      nz: 0.18,
      camX: -1.2,
      camY: -0.2,
      camZ: 2.0,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-013': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Cổ bình thanh thoát',
      description:
        'Dáng bình cổ cao thon gọn kết hợp lớp men trắng ngà đặc trưng dòng gốm xuất khẩu Chu Đậu thế kỷ XV.',
      nx: 0,
      ny: 0.38,
      nz: 0.14,
      camX: 0,
      camY: 1.05,
      camZ: 1.9,
      audioSeekRatio: 0.16,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Họa tiết lam cô-ban tinh xảo',
      description:
        'Bút pháp vẽ lam phóng khoáng khắc họa hoa sen và thiên nga sống động quanh thân bình.',
      nx: 0.24,
      ny: 0.04,
      nz: 0.26,
      camX: 1.35,
      camY: 0.35,
      camZ: 1.75,
      audioSeekRatio: 0.5,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Chân đế cánh sen nổi',
      description:
        'Phần chân bình vẽ băng cánh sen cách điệu đều đặn, hoàn thiện bố cục gốm mỹ nghệ Đại Việt.',
      nx: 0,
      ny: -0.34,
      nz: 0.22,
      camX: -1.1,
      camY: -0.3,
      camZ: 1.95,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-016': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Đầu rồng uốn lượn uy nghi',
      description:
        'Nghệ thuật tạo hình kiến trúc cung đình thời Lý – Trần với bờm lửa mềm mại và đường nét mạnh mẽ.',
      nx: 0,
      ny: 0.34,
      nz: 0.22,
      camX: 0.3,
      camY: 0.9,
      camZ: 1.95,
      audioSeekRatio: 0.18,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Hoa văn mây lửa chạm nổi',
      description:
        'Các đường chạm nổi sâu tạo nhịp điệu uyển chuyển, thể hiện thẩm mỹ cao quý của hoàng cung Đại Việt.',
      nx: 0.28,
      ny: 0.04,
      nz: 0.18,
      camX: 1.55,
      camY: 0.35,
      camZ: 1.7,
      audioSeekRatio: 0.52,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Chất liệu đất nung bền bỉ',
      description:
        'Đất sét chọn lọc nung ở nhiệt độ cao giữ nguyên sắc độ và độ sắc nét qua nhiều thế kỷ.',
      nx: -0.22,
      ny: -0.28,
      nz: 0.2,
      camX: -1.45,
      camY: -0.15,
      camZ: 1.85,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-021': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Trán bia chạm rồng chầu nguyệt',
      description:
        'Phần trán bia khắc nổi đôi rồng uốn lượn chầu mặt nguyệt, tôn vinh truyền thống hiếu học ngàn đời.',
      nx: 0,
      ny: 0.38,
      nz: 0.18,
      camX: 0,
      camY: 1.0,
      camZ: 1.95,
      audioSeekRatio: 0.16,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Văn bia khắc chữ Hán sắc nét',
      description:
        'Mặt bia lưu danh sử tích và các bậc hiền tài, được chạm khắc tỉ mỉ trên khối đá xanh nguyên tấm.',
      nx: 0.04,
      ny: 0.05,
      nz: 0.24,
      camX: 0.35,
      camY: 0.25,
      camZ: 1.85,
      audioSeekRatio: 0.5,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Bệ rùa đá trường tồn',
      description:
        'Rùa đá vươn cổ đỡ thân bia tượng trưng cho sự bền vững và trường tồn của nền văn hiến nước nhà.',
      nx: 0,
      ny: -0.34,
      nz: 0.28,
      camX: 1.2,
      camY: -0.2,
      camZ: 1.95,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-023': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Núm ấn rồng năm móng',
      description:
        'Hình rồng cuộn năm móng uy nghi trên núm ấn là biểu trưng quyền uy tối cao của hoàng đế triều Nguyễn.',
      nx: 0,
      ny: 0.32,
      nz: 0.16,
      camX: 0.45,
      camY: 1.05,
      camZ: 1.85,
      audioSeekRatio: 0.18,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Thân ấn đúc vàng ròng nguyên khối',
      description:
        'Đúc năm Minh Mạng thứ 4 (1823) nặng hơn 10 kg vàng, bề mặt chạm khắc tinh xảo minh văn triều đại.',
      nx: 0.32,
      ny: -0.05,
      nz: 0.28,
      camX: 1.5,
      camY: 0.35,
      camZ: 1.75,
      audioSeekRatio: 0.52,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Mặt ấn Hoàng đế Chi Bảo',
      description:
        'Mặt dưới khắc 4 chữ triện "Hoàng đế Chi Bảo" dùng đóng trên các sắc dụ trọng đại của đất nước.',
      nx: -0.24,
      ny: -0.32,
      nz: 0.24,
      camX: -1.4,
      camY: -0.25,
      camZ: 1.9,
      audioSeekRatio: 0.8,
    },
  ],
  'EX-025': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Bình dáng cung đình triều Nguyễn',
      description:
        'Hiện vật ngự dụng mang đường nét cân đối, sang trọng dành riêng cho hoàng cung Huế xưa.',
      nx: 0,
      ny: 0.35,
      nz: 0.16,
      camX: 0,
      camY: 1.0,
      camZ: 1.95,
      audioSeekRatio: 0.18,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Họa tiết rồng mây hoàng gia',
      description:
        'Các hoa văn trang trí sắc nét tôn lên tay nghề đỉnh cao của nghệ nhân tượng cục triều Nguyễn.',
      nx: 0.26,
      ny: 0.04,
      nz: 0.22,
      camX: 1.45,
      camY: 0.35,
      camZ: 1.8,
      audioSeekRatio: 0.52,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Đế & dấu hiệu chế tác',
      description:
        'Phần đế hoàn thiện sắc sảo, khẳng định giá trị lịch sử và nghệ thuật thủ công cung đình.',
      nx: 0,
      ny: -0.34,
      nz: 0.2,
      camX: -1.2,
      camY: -0.25,
      camZ: 2.0,
      audioSeekRatio: 0.78,
    },
  ],
  'EX-029': [
    {
      id: 'hs-1',
      number: 1,
      title: 'Trang bìa lịch sử năm 1927',
      description:
        'Tác phẩm Đường Kách Mệnh in thạch bản tại Quảng Châu, tập hợp bài giảng của lãnh tụ Nguyễn Ái Quốc.',
      nx: 0,
      ny: 0.32,
      nz: 0.18,
      camX: 0,
      camY: 0.85,
      camZ: 2.0,
      audioSeekRatio: 0.16,
    },
    {
      id: 'hs-2',
      number: 2,
      title: 'Nội dung lý luận cách mạng',
      description:
        'Trình bày súc tích, dễ hiểu về con đường giải phóng dân tộc và tư cách người cách mạng.',
      nx: 0.22,
      ny: 0.02,
      nz: 0.22,
      camX: 1.35,
      camY: 0.35,
      camZ: 1.85,
      audioSeekRatio: 0.52,
    },
    {
      id: 'hs-3',
      number: 3,
      title: 'Bảo vật Quốc gia vô giá',
      description:
        'Một trong những bản in gốc hiếm hoi còn lưu giữ nguyên vẹn tại Bảo tàng Lịch sử Quốc gia Việt Nam.',
      nx: -0.18,
      ny: -0.28,
      nz: 0.2,
      camX: -1.3,
      camY: -0.2,
      camZ: 1.95,
      audioSeekRatio: 0.8,
    },
  ],
};

export function getModelHotspots(code: string): ModelHotspot[] {
  return (
    EXHIBIT_HOTSPOTS[code.toUpperCase()] ?? [
      {
        id: 'hs-1',
        number: 1,
        title: 'Chi tiết đỉnh hiện vật',
        description: 'Quan sát cấu trúc và hoa văn phần trên của hiện vật ở góc nhìn 3D.',
        nx: 0,
        ny: 0.38,
        nz: 0.12,
        camX: 0,
        camY: 1.4,
        camZ: 1.8,
        audioSeekRatio: 0.15,
      },
      {
        id: 'hs-2',
        number: 2,
        title: 'Hoa văn bề mặt',
        description: 'Xoay mô hình để chiêm ngưỡng kỹ thuật chế tác và đường nét đặc trưng.',
        nx: 0.28,
        ny: 0.04,
        nz: 0.22,
        camX: 1.5,
        camY: 0.4,
        camZ: 1.75,
        audioSeekRatio: 0.5,
      },
      {
        id: 'hs-3',
        number: 3,
        title: 'Cấu trúc chân đế',
        description: 'Phần đế tạo thế cân đối, thể hiện trình độ tạo hình tinh xảo của nghệ nhân xưa.',
        nx: -0.25,
        ny: -0.3,
        nz: 0.2,
        camX: -1.4,
        camY: -0.2,
        camZ: 1.9,
        audioSeekRatio: 0.78,
      },
    ]
  );
}
