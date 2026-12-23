import type { AudioSource } from 'expo-audio';

/**
 * Offline registry of all 30 spoken Vietnamese .wav audio narrations.
 * Bundled locally via Metro so playback works 100% offline on iOS & Android.
 */
export const EXHIBIT_AUDIOS: Record<string, AudioSource> = {
  'ex_001.wav': require('../../assets/audios/ex_001.wav'),
  'ex_002.wav': require('../../assets/audios/ex_002.wav'),
  'ex_003.wav': require('../../assets/audios/ex_003.wav'),
  'ex_004.wav': require('../../assets/audios/ex_004.wav'),
  'ex_005.wav': require('../../assets/audios/ex_005.wav'),
  'ex_006.wav': require('../../assets/audios/ex_006.wav'),
  'ex_007.wav': require('../../assets/audios/ex_007.wav'),
  'ex_008.wav': require('../../assets/audios/ex_008.wav'),
  'ex_009.wav': require('../../assets/audios/ex_009.wav'),
  'ex_010.wav': require('../../assets/audios/ex_010.wav'),
  'ex_011.wav': require('../../assets/audios/ex_011.wav'),
  'ex_012.wav': require('../../assets/audios/ex_012.wav'),
  'ex_013.wav': require('../../assets/audios/ex_013.wav'),
  'ex_014.wav': require('../../assets/audios/ex_014.wav'),
  'ex_015.wav': require('../../assets/audios/ex_015.wav'),
  'ex_016.wav': require('../../assets/audios/ex_016.wav'),
  'ex_017.wav': require('../../assets/audios/ex_017.wav'),
  'ex_018.wav': require('../../assets/audios/ex_018.wav'),
  'ex_019.wav': require('../../assets/audios/ex_019.wav'),
  'ex_020.wav': require('../../assets/audios/ex_020.wav'),
  'ex_021.wav': require('../../assets/audios/ex_021.wav'),
  'ex_022.wav': require('../../assets/audios/ex_022.wav'),
  'ex_023.wav': require('../../assets/audios/ex_023.wav'),
  'ex_024.wav': require('../../assets/audios/ex_024.wav'),
  'ex_025.wav': require('../../assets/audios/ex_025.wav'),
  'ex_026.wav': require('../../assets/audios/ex_026.wav'),
  'ex_027.wav': require('../../assets/audios/ex_027.wav'),
  'ex_028.wav': require('../../assets/audios/ex_028.wav'),
  'ex_029.wav': require('../../assets/audios/ex_029.wav'),
  'ex_030.wav': require('../../assets/audios/ex_030.wav'),
};

/**
 * Curated synced transcript lines for flagship exhibits (Màn 43–44).
 * All other exhibits cleanly split their Vietnamese description into timed lines.
 */
const CURATED_TRANSCRIPTS: Record<string, string[]> = {
  'EX-001': [
    'Trống đồng Ngọc Lũ là bảo vật tiêu biểu bậc nhất của văn hóa Đông Sơn.',
    'Giữa mặt trống là ngôi sao 14 cánh tượng trưng cho mặt trời thiêng liêng.',
    'Những cánh chim Lạc bay ngược chiều kim đồng hồ quanh mặt trống.',
    'Thân trống khắc họa sinh động cảnh lễ hội, thuyền chiến và 4 quai dây thừng tinh xảo.',
  ],
  'EX-002': [
    'Thạp đồng Đào Thịnh là chiếc thạp Đông Sơn lớn và nguyên vẹn bậc nhất Việt Nam.',
    'Nắp thạp nổi bật với bốn cặp tượng nam nữ thể hiện tín ngưỡng phồn thực cổ xưa.',
    'Thân thạp khắc đoàn thuyền chiến và các chiến binh mang vũ khí vượt sóng.',
  ],
  'EX-003': [
    'Trống đồng Hoàng Hạ có niên đại khoảng 2.500 năm, phát hiện tại Hà Nội.',
    'Chính giữa mặt trống là ngôi sao 16 cánh cùng vòng 14 chim Lạc sải cánh.',
    'Hoa văn nhà sàn mái cong minh chứng trình độ đúc đồng bậc thầy của người Việt cổ.',
  ],
  'EX-023': [
    'Ấn vàng Hoàng đế Chi Bảo được đúc năm Minh Mạng thứ 4 bằng vàng ròng hơn 10 kg.',
    'Quai ấn tạo hình rồng năm móng uốn lượn uy nghi, tượng trưng quyền uy tối cao.',
    'Bảo vật gắn liền với dấu mốc lịch sử vua Bảo Đại trao ấn kiếm năm 1945.',
  ],
  'EX-029': [
    'Bản thảo Đường Kách Mệnh là tác phẩm lý luận cách mạng đầu tiên của Nguyễn Ái Quốc.',
    'Tập hợp các bài giảng huấn luyện cán bộ cách mạng tại Quảng Châu năm 1927.',
    'Hiện vật lưu giữ giá trị lịch sử vô giá của phong trào giải phóng dân tộc Việt Nam.',
  ],
};

export function getTranscriptLines(code: string, description: string): string[] {
  if (CURATED_TRANSCRIPTS[code]) {
    return CURATED_TRANSCRIPTS[code];
  }
  const sentences = description
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length >= 2) return sentences;

  // Fallback split on commas/semicolons for single-sentence descriptions
  const clauses = description
    .split(/,\s+/)
    .map((c) => c.trim())
    .filter(Boolean);
  return clauses.length > 0 ? clauses : [description];
}
