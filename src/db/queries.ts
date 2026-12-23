import { getDatabase } from './database';
import { type Exhibit, type Tour } from '../types/museum';

export interface MuseumStats {
  roomCount: number;
  exhibitCount: number;
  tourCount: number;
  model3dCount: number;
}

export interface RoomSummary {
  room: string;
  shortTitle: string;
  categoryOverline: string;
  description: string;
  exhibitCount: number;
  coverImageKey: string;
}

export interface ThemeSummary {
  theme: string;
  exhibitCount: number;
  coverImageKey: string;
}

export interface TourWithMeta extends Tour {
  stopCount: number;
}

export interface TourStopExhibit extends Exhibit {
  stopOrder: number;
  isVisited: boolean;
}

export interface ExhibitWithState extends Exhibit {
  isVisited: boolean;
  isBookmarked: boolean;
}

export interface TourProgress {
  total: number;
  completed: number;
  remaining: number;
  percent: number;
}

interface RawExhibitRow {
  code: string;
  title: string;
  room: string;
  theme: string;
  description: string;
  image_key: string;
  audio_key: string;
  audio_duration_sec: number;
  visit_minutes: number;
  has_3d_model: number;
}

function mapExhibitRow(row: RawExhibitRow): Exhibit {
  return {
    code: row.code,
    title: row.title,
    room: row.room,
    theme: row.theme,
    description: row.description,
    imageKey: row.image_key,
    audioKey: row.audio_key,
    audioDurationSec: row.audio_duration_sec,
    visitMinutes: row.visit_minutes,
    has3dModel: row.has_3d_model === 1,
  };
}

export async function getMuseumStats(): Promise<MuseumStats> {
  const db = await getDatabase();
  const roomRow = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(DISTINCT room) AS count FROM exhibits`
  );
  const exRow = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM exhibits`
  );
  const tourRow = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM tours`
  );
  const modelRow = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM exhibits WHERE has_3d_model = 1`
  );

  return {
    roomCount: roomRow?.count ?? 5,
    exhibitCount: exRow?.count ?? 30,
    tourCount: tourRow?.count ?? 4,
    model3dCount: modelRow?.count ?? 12,
  };
}

export const ROOM_METADATA: Record<
  string,
  { order: number; shortTitle: string; overline: string; description: string; cover: string }
> = {
  'Phòng Văn hóa Đông Sơn': {
    order: 1,
    shortTitle: 'Phòng Đông Sơn',
    overline: 'KHẢO CỔ HỌC',
    description: 'Từ đồ dùng đến nhạc khí, khám phá kỹ thuật đúc đồng đỉnh cao của người Việt cổ.',
    cover: 'ex_001.jpg',
  },
  'Phòng Văn hóa Champa & Óc Eo': {
    order: 2,
    shortTitle: 'Champa & Óc Eo',
    overline: 'VĂN HÓA PHƯƠNG NAM',
    description: 'Chiêm ngưỡng nghệ thuật điêu khắc đá, đồng và kim hoàn rực rỡ của vương quốc cổ.',
    cover: 'ex_009.jpg',
  },
  'Phòng Lý – Trần – Lê – Mạc': {
    order: 3,
    shortTitle: 'Lý – Trần – Lê – Mạc',
    overline: 'NGHỆ THUẬT & TRIỀU ĐẠI',
    description: 'Tinh hoa gốm hoa nâu, hoa lam Chu Đậu, bia đá và kiến trúc cung đình Đại Việt.',
    cover: 'ex_013.jpg',
  },
  'Phòng Tây Sơn – Triều Nguyễn': {
    order: 4,
    shortTitle: 'Tây Sơn – Triều Nguyễn',
    overline: 'HOÀNG CUNG & BẢO ẤN',
    description: 'Bộ sưu tập ấn vàng, ấn ngọc, kim sách và đồ ngự dụng biểu trưng quyền uy triều đại.',
    cover: 'ex_023.jpg',
  },
  'Phòng Lịch sử Cận – Hiện đại': {
    order: 5,
    shortTitle: 'Cận – Hiện đại',
    overline: 'LỊCH SỬ CÁCH MẠNG',
    description: 'Những bảo vật lịch sử và bút tích thiêng liêng gắn liền với Chủ tịch Hồ Chí Minh.',
    cover: 'ex_029.jpg',
  },
};

export async function getRoomsSummary(): Promise<RoomSummary[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ room: string; exhibit_count: number }>(
    `SELECT room, COUNT(*) AS exhibit_count FROM exhibits GROUP BY room`
  );

  return rows
    .map((r) => {
      const meta = ROOM_METADATA[r.room];
      return {
        room: r.room,
        shortTitle: meta?.shortTitle ?? r.room.replace(/^Phòng\s+/i, ''),
        categoryOverline: meta?.overline ?? 'TRƯNG BÀY',
        description: meta?.description ?? '',
        exhibitCount: r.exhibit_count,
        coverImageKey: meta?.cover ?? 'ex_001.jpg',
        _order: meta?.order ?? 99,
      };
    })
    .sort((a, b) => a._order - b._order)
    .map(({ _order: _, ...rest }) => rest);
}

export async function getExhibitsByRoom(roomName: string): Promise<Exhibit[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<RawExhibitRow>(
    `SELECT * FROM exhibits WHERE room = ? ORDER BY code ASC`,
    [roomName]
  );
  return rows.map(mapExhibitRow);
}

const THEME_ORDER: Record<string, { order: number; cover: string }> = {
  'Khảo cổ học': { order: 1, cover: 'ex_001.jpg' },
  'Lịch sử & Triều đại': { order: 2, cover: 'ex_023.jpg' },
  'Nghệ thuật truyền thống': { order: 3, cover: 'ex_013.jpg' },
  'Lịch sử Cận – Hiện đại': { order: 4, cover: 'ex_029.jpg' },
};

export async function getThemesSummary(): Promise<ThemeSummary[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ theme: string; exhibit_count: number }>(
    `SELECT theme, COUNT(*) AS exhibit_count FROM exhibits GROUP BY theme`
  );
  return rows
    .map((r) => ({
      theme: r.theme,
      exhibitCount: r.exhibit_count,
      coverImageKey: THEME_ORDER[r.theme]?.cover ?? 'ex_001.jpg',
      _order: THEME_ORDER[r.theme]?.order ?? 99,
    }))
    .sort((a, b) => a._order - b._order)
    .map(({ _order: _, ...rest }) => rest);
}

export async function getAllTours(): Promise<TourWithMeta[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    title: string;
    theme: string;
    description: string;
    cover_image_key: string;
    estimated_minutes: number;
    stop_count: number;
  }>(
    `SELECT t.id, t.title, t.theme, t.description, t.cover_image_key, t.estimated_minutes,
            COUNT(ts.exhibit_code) AS stop_count
     FROM tours t
     LEFT JOIN tour_stops ts ON ts.tour_id = t.id
     GROUP BY t.id
     ORDER BY t.id ASC`
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    theme: row.theme,
    description: row.description,
    coverImageKey: row.cover_image_key,
    estimatedMinutes: row.estimated_minutes,
    stopCount: row.stop_count,
  }));
}

export async function getFeaturedTour(): Promise<TourWithMeta | null> {
  const tours = await getAllTours();
  return tours.find((t) => t.id === 'TOUR-01') ?? tours[0] ?? null;
}

export async function getTourStopsWithExhibits(
  tourId: string
): Promise<TourStopExhibit[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<
    RawExhibitRow & { stop_order: number; is_visited: number | null }
  >(
    `SELECT e.*, ts.stop_order, COALESCE(u.is_visited, 0) AS is_visited
     FROM tour_stops ts
     INNER JOIN exhibits e ON e.code = ts.exhibit_code
     LEFT JOIN user_exhibit_state u ON u.exhibit_code = e.code
     WHERE ts.tour_id = ?
     ORDER BY ts.stop_order ASC`,
    [tourId]
  );

  return rows.map((row) => ({
    ...mapExhibitRow(row),
    stopOrder: row.stop_order,
    isVisited: row.is_visited === 1,
  }));
}

export async function getFeaturedExhibits(): Promise<Exhibit[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<RawExhibitRow>(
    `SELECT * FROM exhibits
     WHERE code IN ('EX-001', 'EX-023', 'EX-013', 'EX-029', 'EX-009', 'EX-016')
     ORDER BY CASE code
       WHEN 'EX-001' THEN 1
       WHEN 'EX-023' THEN 2
       WHEN 'EX-013' THEN 3
       WHEN 'EX-029' THEN 4
       WHEN 'EX-009' THEN 5
       WHEN 'EX-016' THEN 6
       ELSE 99
     END`
  );
  return rows.map(mapExhibitRow);
}

export async function getActiveTourId(): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string | null }>(
    `SELECT value FROM app_preferences WHERE key = 'active_tour_id'`
  );
  return row?.value ?? null;
}

export async function setActiveTourId(tourId: string | null): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT OR REPLACE INTO app_preferences (key, value, updated_at)
     VALUES ('active_tour_id', ?, ?)`,
    [tourId, now]
  );
}

/**
 * Pure tour progress calculation per SPEC & v5_Chot:
 * Completed(T) = |TourStops(T) ∩ Visited|
 * Out-of-tour exhibits NEVER inflate progress.
 */
export function computeTourProgress(stops: TourStopExhibit[]): TourProgress {
  const total = stops.length;
  const completed = stops.filter((s) => s.isVisited).length;
  const remaining = Math.max(0, total - completed);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, remaining, percent };
}

export function formatDurationMMSS(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export async function getAllExhibitsWithState(): Promise<ExhibitWithState[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<
    RawExhibitRow & { is_visited: number | null; is_bookmarked: number | null }
  >(
    `SELECT e.*,
            COALESCE(u.is_visited, 0) AS is_visited,
            COALESCE(u.is_bookmarked, 0) AS is_bookmarked
     FROM exhibits e
     LEFT JOIN user_exhibit_state u ON u.exhibit_code = e.code
     ORDER BY e.code ASC`
  );

  return rows.map((r) => ({
    ...mapExhibitRow(r),
    isVisited: r.is_visited === 1,
    isBookmarked: r.is_bookmarked === 1,
  }));
}

/**
 * Toggles Bookmark state independently of Visited state in SQLite user_exhibit_state.
 */
export async function toggleExhibitBookmark(exhibitCode: string): Promise<boolean> {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<{
    is_visited: number;
    visited_at: string | null;
    is_bookmarked: number;
  }>(
    `SELECT is_visited, visited_at, is_bookmarked FROM user_exhibit_state WHERE exhibit_code = ?`,
    [exhibitCode]
  );

  const nextBookmarked = existing ? (existing.is_bookmarked === 1 ? 0 : 1) : 1;
  const now = nextBookmarked === 1 ? new Date().toISOString() : null;

  await db.runAsync(
    `INSERT INTO user_exhibit_state (exhibit_code, is_visited, visited_at, is_bookmarked, bookmarked_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(exhibit_code) DO UPDATE SET
       is_bookmarked = excluded.is_bookmarked,
       bookmarked_at = excluded.bookmarked_at`,
    [
      exhibitCode,
      existing?.is_visited ?? 0,
      existing?.visited_at ?? null,
      nextBookmarked,
      now,
    ]
  );

  return nextBookmarked === 1;
}

/**
 * Toggles Visited state independently of Bookmark state in SQLite user_exhibit_state.
 */
export async function toggleExhibitVisited(exhibitCode: string): Promise<boolean> {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<{
    is_visited: number;
    is_bookmarked: number;
    bookmarked_at: string | null;
  }>(
    `SELECT is_visited, is_bookmarked, bookmarked_at FROM user_exhibit_state WHERE exhibit_code = ?`,
    [exhibitCode]
  );

  const nextVisited = existing ? (existing.is_visited === 1 ? 0 : 1) : 1;
  const now = nextVisited === 1 ? new Date().toISOString() : null;

  await db.runAsync(
    `INSERT INTO user_exhibit_state (exhibit_code, is_visited, visited_at, is_bookmarked, bookmarked_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(exhibit_code) DO UPDATE SET
       is_visited = excluded.is_visited,
       visited_at = excluded.visited_at`,
    [
      exhibitCode,
      nextVisited,
      now,
      existing?.is_bookmarked ?? 0,
      existing?.bookmarked_at ?? null,
    ]
  );

  return nextVisited === 1;
}

export async function getExhibitByCode(code: string): Promise<ExhibitWithState | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<
    RawExhibitRow & { is_visited: number | null; is_bookmarked: number | null }
  >(
    `SELECT e.*,
            COALESCE(u.is_visited, 0) AS is_visited,
            COALESCE(u.is_bookmarked, 0) AS is_bookmarked
     FROM exhibits e
     LEFT JOIN user_exhibit_state u ON u.exhibit_code = e.code
     WHERE UPPER(e.code) = UPPER(?)`,
    [code.trim()]
  );

  if (!row) return null;
  return {
    ...mapExhibitRow(row),
    isVisited: row.is_visited === 1,
    isBookmarked: row.is_bookmarked === 1,
  };
}

export async function isExhibitInTour(
  tourId: string,
  exhibitCode: string
): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ found: number }>(
    `SELECT 1 AS found FROM tour_stops WHERE tour_id = ? AND exhibit_code = ?`,
    [tourId, exhibitCode]
  );
  return Boolean(row);
}

/**
 * Parses raw QR payload ("MUSEUM:EX-001" or "EX-001") into normalized exhibit code.
 */
export function parseExhibitQrOrCode(raw: string): {
  valid: boolean;
  code?: string;
  error?: string;
} {
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) {
    return { valid: false, error: 'Vui lòng nhập mã hiện vật (ví dụ: EX-001).' };
  }
  const stripped = trimmed.startsWith('MUSEUM:')
    ? trimmed.slice('MUSEUM:'.length).trim()
    : trimmed;

  if (!/^EX-\d{3}$/.test(stripped)) {
    return {
      valid: false,
      error: 'Sai định dạng mã. Định dạng hợp lệ là EX-001 đến EX-030.',
    };
  }
  return { valid: true, code: stripped };
}
