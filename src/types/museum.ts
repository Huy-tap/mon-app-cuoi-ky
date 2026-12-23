export interface Exhibit {
  code: string;
  title: string;
  room: string;
  theme: string;
  description: string;
  imageKey: string;
  audioKey: string;
  audioDurationSec: number;
  visitMinutes: number;
  has3dModel: boolean;
}

export interface Tour {
  id: string;
  title: string;
  theme: string;
  description: string;
  coverImageKey: string;
  estimatedMinutes: number;
}

export interface TourStop {
  tourId: string;
  exhibitCode: string;
  stopOrder: number;
}

export interface UserExhibitState {
  exhibitCode: string;
  isVisited: boolean;
  visitedAt: string | null;
  isBookmarked: boolean;
  bookmarkedAt: string | null;
}

export interface Hotspot3D {
  id: string;
  exhibitCode: string;
  number: number;
  title: string;
  description: string;
  nx: number;
  ny: number;
  nz: number;
}

export type RootScreenName = 'Welcome' | 'Onboarding' | 'MainTabs';
