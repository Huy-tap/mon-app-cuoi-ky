import { type Hotspot3D } from '../types/museum';

// Static 3D hotspot coordinates (keeps SQLite strictly at 5 ERD tables)
export const HOTSPOTS_3D: Hotspot3D[] = [
  {
    id: 'HS-001-01',
    exhibitCode: 'EX-001',
    number: 1,
    title: 'Ngôi sao 14 cánh',
    description:
      'Chính giữa mặt trống đúc nổi ngôi sao 14 cánh tượng trưng cho mặt trời — biểu tượng tối cao của cư dân nông nghiệp lúa nước Đông Sơn.',
    nx: 0,
    ny: 0.48,
    nz: 0.05,
  },
  {
    id: 'HS-001-02',
    exhibitCode: 'EX-001',
    number: 2,
    title: 'Hoa văn chim Lạc',
    description:
      'Các vành hoa văn đồng tâm khắc họa đàn chim Lạc sải cánh bay ngược chiều kim đồng hồ cùng sinh hoạt lễ hội cổ xưa.',
    nx: 0.32,
    ny: 0.44,
    nz: 0.25,
  },
  {
    id: 'HS-001-03',
    exhibitCode: 'EX-001',
    number: 3,
    title: 'Quai trống dây thừng',
    description:
      'Bốn quai đôi đúc nổi hoa văn bện dây thừng tinh xảo gắn cân đối ở tang trống, thể hiện kỹ thuật đúc đồng bậc thầy của người Việt cổ.',
    nx: 0.44,
    ny: 0.08,
    nz: 0.28,
  },
];
