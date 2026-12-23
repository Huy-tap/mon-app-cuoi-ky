// Exact Isometric Museum Map Coordinates matching map_5_rooms_isometric.jpg (1000x1000)
// and map_single_room_isometric.jpg (1000x750) — 100% offline

export interface MuseumRoomPlaque {
  id: string;
  roomName: string;
  label: string;
  x: number;
  y: number;
  width: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export const FULL_MAP_VIEWBOX = { width: 1000, height: 1000 };
export const FULL_MAP_ENTRANCE: Point2D = { x: 256, y: 760 };

// 5 Interactive Room Plaques placed cleanly over each isometric gallery wing
export const MUSEUM_ROOMS_ISO: MuseumRoomPlaque[] = [
  {
    id: 'room-1',
    roomName: 'Phòng Văn hóa Đông Sơn',
    label: 'Đông Sơn',
    x: 332,
    y: 492,
    width: 158,
  },
  {
    id: 'room-2',
    roomName: 'Phòng Văn hóa Champa & Óc Eo',
    label: 'Champa & Óc Eo',
    x: 222,
    y: 266,
    width: 214,
  },
  {
    id: 'room-3',
    roomName: 'Phòng Lý – Trần – Lê – Mạc',
    label: 'Lý – Trần – Lê – Mạc',
    x: 500,
    y: 162,
    width: 252,
  },
  {
    id: 'room-4',
    roomName: 'Phòng Tây Sơn – Triều Nguyễn',
    label: 'Tây Sơn – Nguyễn',
    x: 780,
    y: 298,
    width: 228,
  },
  {
    id: 'room-5',
    roomName: 'Phòng Lịch sử Cận – Hiện đại',
    label: 'Cận – Hiện đại',
    x: 742,
    y: 678,
    width: 204,
  },
];

// All 30 exhibits mapped directly onto the illuminated display cases in each of the 5 rooms
export const EXHIBIT_MAP_COORDS: Record<string, Point2D> = {
  // Phòng 1: Văn hóa Đông Sơn (Bottom-Left wing right inside entrance)
  'EX-001': { x: 258, y: 598 },
  'EX-002': { x: 312, y: 548 },
  'EX-003': { x: 405, y: 668 },
  'EX-004': { x: 474, y: 632 },
  'EX-005': { x: 206, y: 558 },
  'EX-006': { x: 368, y: 596 },
  'EX-007': { x: 185, y: 534 },

  // Phòng 2: Văn hóa Champa & Óc Eo (Upper-Left wing — statues)
  'EX-008': { x: 170, y: 392 },
  'EX-009': { x: 220, y: 358 },
  'EX-010': { x: 264, y: 324 },
  'EX-011': { x: 322, y: 382 },
  'EX-012': { x: 278, y: 414 },

  // Phòng 3: Lý – Trần – Lê – Mạc (Top-Center hall — ceramics & steles)
  'EX-013': { x: 462, y: 248 },
  'EX-014': { x: 546, y: 234 },
  'EX-015': { x: 616, y: 278 },
  'EX-016': { x: 528, y: 312 },
  'EX-017': { x: 608, y: 344 },
  'EX-018': { x: 440, y: 278 },
  'EX-019': { x: 568, y: 318 },

  // Phòng 4: Tây Sơn – Triều Nguyễn (Top-Right hall — gold seals & robes)
  'EX-020': { x: 686, y: 314 },
  'EX-021': { x: 768, y: 352 },
  'EX-022': { x: 838, y: 386 },
  'EX-023': { x: 716, y: 398 },
  'EX-024': { x: 778, y: 436 },
  'EX-025': { x: 662, y: 346 },

  // Phòng 5: Lịch sử Cận – Hiện đại (Bottom-Right wing — manuscripts & portrait bust)
  'EX-026': { x: 680, y: 536 },
  'EX-027': { x: 718, y: 616 },
  'EX-028': { x: 670, y: 646 },
  'EX-029': { x: 778, y: 558 },
  'EX-030': { x: 586, y: 594 },
};

// Single-Room Zoom Isometric Coordinates (ViewBox 1000 x 750)
export const SINGLE_ROOM_VIEWBOX = { width: 1000, height: 750 };
export const SINGLE_ROOM_ENTRANCE: Point2D = { x: 682, y: 642 };

export const SINGLE_ROOM_SLOTS: Point2D[] = [
  { x: 400, y: 468 }, // Front-left glass pedestal (Dong Son drum)
  { x: 402, y: 304 }, // Back-left glass pedestal (Bronze jar)
  { x: 595, y: 382 }, // Middle-right glass pedestal (Artifact statue)
  { x: 562, y: 232 }, // Back-center wall display
  { x: 262, y: 352 }, // Left wall niche
  { x: 795, y: 386 }, // Right wall niche
  { x: 620, y: 274 }, // Upper-right wall display
];
