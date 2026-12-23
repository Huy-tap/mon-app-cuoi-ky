import React, { useState } from 'react';
import { View } from 'react-native';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { AboutMuseumScreen } from '../screens/AboutMuseumScreen';
import { TourGuideScreen } from '../screens/TourGuideScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { DisplaySettingsScreen } from '../screens/DisplaySettingsScreen';
import { AudioSettingsScreen } from '../screens/AudioSettingsScreen';
import { RoomsListScreen } from '../screens/RoomsListScreen';
import { RoomDetailScreen } from '../screens/RoomDetailScreen';
import { ThemesListScreen } from '../screens/ThemesListScreen';
import { ToursListScreen } from '../screens/ToursListScreen';
import { TourDetailScreen } from '../screens/TourDetailScreen';
import { TourItineraryScreen } from '../screens/TourItineraryScreen';
import { StartTourScreen } from '../screens/StartTourScreen';
import { MuseumMapScreen, type MapMode } from '../screens/MuseumMapScreen';
import { CatalogScreen } from '../screens/CatalogScreen';
import { ExhibitDetailScreen } from '../screens/ExhibitDetailScreen';
import { ExhibitStoryScreen } from '../screens/ExhibitStoryScreen';
import { Exhibit3DViewerScreen } from '../screens/Exhibit3DViewerScreen';
import { AudioPlayerScreen } from '../screens/AudioPlayerScreen';
import { SavedProgressScreen } from '../screens/SavedProgressScreen';
import { ScannerScreen } from '../screens/ScannerScreen';
import { TourCompletionScreen } from '../screens/TourCompletionScreen';
import { JourneyReviewScreen } from '../screens/JourneyReviewScreen';
import { MiniAudioPlayer } from '../components/MiniAudioPlayer';
import { type TourWithMeta } from '../db';
import { type BottomTabKey } from '../components/BottomTabBar';

type RouteEntry =
  | { name: 'Welcome' }
  | { name: 'Onboarding' }
  | { name: 'Home' }
  | { name: 'AboutMuseum' }
  | { name: 'TourGuide' }
  | { name: 'Settings' }
  | { name: 'DisplaySettings' }
  | { name: 'AudioSettings' }
  | { name: 'RoomsList' }
  | { name: 'RoomDetail'; roomName: string }
  | { name: 'ThemesList' }
  | { name: 'ToursList' }
  | { name: 'TourDetail'; tour: TourWithMeta; initialMode?: 'overview' | 'stops' }
  | { name: 'TourItinerary'; tour: TourWithMeta }
  | { name: 'StartTour'; tour: TourWithMeta }
  | {
      name: 'MuseumMap';
      mode: MapMode;
      tour?: TourWithMeta;
      roomName?: string;
      focusExhibitCode?: string;
    }
  | {
      name: 'Catalog';
      initialRoom?: string | null;
      initialTheme?: string | null;
      autoFocusSearch?: boolean;
    }
  | { name: 'ExhibitDetail'; exhibitCode: string }
  | { name: 'ExhibitStory'; exhibitCode: string }
  | { name: 'Exhibit3D'; exhibitCode: string }
  | { name: 'AudioPlayer'; exhibitCode: string }
  | { name: 'TourCompletion'; tour: TourWithMeta }
  | { name: 'JourneyReview'; tour: TourWithMeta }
  | { name: 'SavedProgress' }
  | { name: 'Scanner' };

interface AppNavigatorProps {
  dbSummary: { exhibitCount: number; tourCount: number } | null;
}

const TAB_BAR_ROUTES = new Set<RouteEntry['name']>([
  'Home',
  'Catalog',
  'Scanner',
  'SavedProgress',
  'RoomsList',
  'ToursList',
  'TourCompletion',
]);

const HIDE_MINI_PLAYER_ROUTES = new Set<RouteEntry['name']>([
  'Welcome',
  'Onboarding',
  'AudioPlayer',
  'Exhibit3D',
]);

/**
 * Root Stack Navigator for "Dấu Việt" Museum App.
 * ALL 57/57 screens implemented!
 *  - 01–04: Welcome + Onboarding
 *  - 05–10: Home, AboutMuseum, TourGuide, Settings, Display, Audio
 *  - 11–17: Rooms, RoomDetail, Themes, ToursList, TourDetail, TourItinerary
 *  - 18–21: Isometric 5-Room & 1-Room Map, StartTour
 *  - 22–26: Catalog (Grid, Search, Filter Modal, Empty, Filtered List + Audio Highlight)
 *  - 27–28, 36–37, 45, 49, 51–55: ExhibitDetail + Story
 *  - 29, 50: SavedProgress (Tab 4 Đã lưu)
 *  - 30–35: Scanner (Tab 3 Quét mã)
 *  - 38–42: Exhibit3DViewer (12 offline .glb models + interactive hotspots)
 *  - 43–44, 46: Fullscreen AudioPlayer + Floating MiniAudioPlayer (Single Audio Manager)
 *  - 47–48, 54, 56–57: Active Tour Home, Cancel Modal, Progress, Completion, Journey Review
 */
export function AppNavigator({ dbSummary }: AppNavigatorProps) {
  const [stack, setStack] = useState<RouteEntry[]>([{ name: 'Welcome' }]);

  const current = stack[stack.length - 1];

  const push = (next: RouteEntry) => {
    setStack((prev) => [...prev, next]);
  };

  const pop = () => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: 'Home' }]));
  };

  const resetTo = (target: RouteEntry) => {
    setStack([target]);
  };

  const handleTabSelect = (tab: BottomTabKey) => {
    switch (tab) {
      case 'tours':
        resetTo({ name: 'Home' });
        break;
      case 'catalog':
        resetTo({ name: 'Catalog' });
        break;
      case 'scanner':
        resetTo({ name: 'Scanner' });
        break;
      case 'saved':
        resetTo({ name: 'SavedProgress' });
        break;
    }
  };

  const openExhibit = (exhibitCode: string) =>
    push({ name: 'ExhibitDetail', exhibitCode });

  const openAudioPlayer = (exhibitCode: string) =>
    push({ name: 'AudioPlayer', exhibitCode });

  const open3DViewer = (exhibitCode: string) =>
    push({ name: 'Exhibit3D', exhibitCode });

  const renderScreen = () => {
    switch (current.name) {
      case 'Welcome':
        return (
          <WelcomeScreen
            dbSummary={dbSummary}
            onStartExplore={() => push({ name: 'Onboarding' })}
            onSkipIntro={() => resetTo({ name: 'Home' })}
          />
        );
      case 'Onboarding':
        return (
          <OnboardingScreen
            onComplete={() => resetTo({ name: 'Home' })}
            onSkip={() => resetTo({ name: 'Home' })}
          />
        );
      case 'AboutMuseum':
        return (
          <AboutMuseumScreen
            onBack={pop}
            onOpenGuide={() => push({ name: 'TourGuide' })}
            onOpenSettings={() => push({ name: 'Settings' })}
            onOpenMap={() => push({ name: 'MuseumMap', mode: 'tourPreview' })}
          />
        );
      case 'TourGuide':
        return (
          <TourGuideScreen
            onBack={pop}
            onOpenSettings={() => push({ name: 'Settings' })}
          />
        );
      case 'Settings':
        return (
          <SettingsScreen
            onBack={pop}
            onOpenDisplaySettings={() => push({ name: 'DisplaySettings' })}
            onOpenAudioSettings={() => push({ name: 'AudioSettings' })}
            onOpenGuide={() => push({ name: 'TourGuide' })}
            onOpenAbout={() => push({ name: 'AboutMuseum' })}
          />
        );
      case 'DisplaySettings':
        return <DisplaySettingsScreen onBack={pop} />;
      case 'AudioSettings':
        return <AudioSettingsScreen onBack={pop} />;
      case 'RoomsList':
        return (
          <RoomsListScreen
            onSelectRoom={(roomName) => push({ name: 'RoomDetail', roomName })}
            onOpenThemes={() => push({ name: 'ThemesList' })}
            onOpenMap={() => push({ name: 'MuseumMap', mode: 'tourPreview' })}
            onSelectTab={handleTabSelect}
          />
        );
      case 'RoomDetail':
        return (
          <RoomDetailScreen
            roomName={current.roomName}
            onBack={pop}
            onOpenExhibit={openExhibit}
            onOpenRoomMap={(roomName) =>
              push({ name: 'MuseumMap', mode: 'roomMap', roomName })
            }
          />
        );
      case 'ThemesList':
        return (
          <ThemesListScreen
            onBack={pop}
            onSelectTheme={(theme) =>
              push({ name: 'Catalog', initialTheme: theme })
            }
          />
        );
      case 'ToursList':
        return (
          <ToursListScreen
            onSelectTour={(tour) =>
              push({
                name: 'TourDetail',
                tour,
                initialMode: tour.id === 'TOUR-02' ? 'stops' : 'overview',
              })
            }
            onSelectTab={handleTabSelect}
          />
        );
      case 'TourDetail':
        return (
          <TourDetailScreen
            tour={current.tour}
            initialMode={current.initialMode}
            onBack={pop}
            onOpenOtherTours={() => resetTo({ name: 'ToursList' })}
            onOpenItinerary={(tour) => push({ name: 'TourItinerary', tour })}
            onOpenTourMap={(tour) =>
              push({ name: 'MuseumMap', mode: 'tourPreview', tour })
            }
            onOpenExhibit={openExhibit}
            onStartTour={(tour) => push({ name: 'StartTour', tour })}
          />
        );
      case 'TourItinerary':
        return (
          <TourItineraryScreen
            tour={current.tour}
            onBack={pop}
            onOpenTourMap={(tour) =>
              push({ name: 'MuseumMap', mode: 'tourPreview', tour })
            }
            onOpenExhibit={openExhibit}
            onStartTour={(tour) => push({ name: 'StartTour', tour })}
            onTourCompleted={(tour) => push({ name: 'TourCompletion', tour })}
          />
        );
      case 'StartTour':
        return (
          <StartTourScreen
            tour={current.tour}
            onBack={pop}
            onOpenDirectionsMap={(tour, focusExhibitCode) =>
              push({
                name: 'MuseumMap',
                mode: 'activeTour',
                tour,
                focusExhibitCode,
              })
            }
            onOpenItinerary={(tour) => push({ name: 'TourItinerary', tour })}
          />
        );
      case 'MuseumMap':
        return (
          <MuseumMapScreen
            mode={current.mode}
            tour={current.tour}
            roomName={current.roomName}
            focusExhibitCode={current.focusExhibitCode}
            onBack={pop}
            onStartTourFromMap={(tour) => push({ name: 'StartTour', tour })}
            onOpenScanner={() => resetTo({ name: 'Scanner' })}
            onOpenExhibit={openExhibit}
            onOpenCatalog={() => resetTo({ name: 'Catalog' })}
          />
        );
      case 'Catalog':
        return (
          <CatalogScreen
            initialRoom={current.initialRoom ?? null}
            initialTheme={current.initialTheme ?? null}
            autoFocusSearch={current.autoFocusSearch ?? false}
            onOpenExhibit={openExhibit}
            onOpenMap={() => push({ name: 'MuseumMap', mode: 'tourPreview' })}
            onOpenRooms={() => push({ name: 'RoomsList' })}
            onSelectTab={handleTabSelect}
          />
        );
      case 'ExhibitDetail':
        return (
          <ExhibitDetailScreen
            exhibitCode={current.exhibitCode}
            onBack={pop}
            onOpenSavedTab={() => resetTo({ name: 'SavedProgress' })}
            onOpenStory={(code) =>
              push({ name: 'ExhibitStory', exhibitCode: code })
            }
            onOpenAudioPlayer={openAudioPlayer}
            onOpen3DViewer={open3DViewer}
            onOpenExhibit={openExhibit}
            onReturnToTour={(tour) => push({ name: 'TourItinerary', tour })}
            onTourCompleted={(tour) => push({ name: 'TourCompletion', tour })}
            onOpenRoomMap={(roomName, exhibitCode) =>
              push({
                name: 'MuseumMap',
                mode: 'roomMap',
                roomName,
                focusExhibitCode: exhibitCode,
              })
            }
          />
        );
      case 'ExhibitStory':
        return (
          <ExhibitStoryScreen
            exhibitCode={current.exhibitCode}
            onBack={pop}
            onOpenAudioPlayer={openAudioPlayer}
            onOpen3DViewer={open3DViewer}
          />
        );
      case 'Exhibit3D':
        return (
          <Exhibit3DViewerScreen
            exhibitCode={current.exhibitCode}
            onBack={pop}
          />
        );
      case 'AudioPlayer':
        return (
          <AudioPlayerScreen
            exhibitCode={current.exhibitCode}
            onMinimize={pop}
          />
        );
      case 'TourCompletion':
        return (
          <TourCompletionScreen
            tour={current.tour}
            onReviewJourney={(tour) => push({ name: 'JourneyReview', tour })}
            onChooseOtherTour={() => resetTo({ name: 'ToursList' })}
            onSelectTab={handleTabSelect}
          />
        );
      case 'JourneyReview':
        return (
          <JourneyReviewScreen
            tour={current.tour}
            onBack={pop}
            onOpenExhibit={openExhibit}
            onGoHome={() => resetTo({ name: 'Home' })}
          />
        );
      case 'SavedProgress':
        return (
          <SavedProgressScreen
            onOpenExhibit={openExhibit}
            onContinueTour={(tour) => push({ name: 'TourItinerary', tour })}
            onOpenCatalog={() => resetTo({ name: 'Catalog' })}
            onSelectTab={handleTabSelect}
          />
        );
      case 'Scanner':
        return (
          <ScannerScreen
            onExhibitIdentified={openExhibit}
            onSelectTab={handleTabSelect}
          />
        );
      case 'Home':
      default:
        return (
          <HomeScreen
            onOpenAboutMuseum={() => push({ name: 'AboutMuseum' })}
            onReplayIntro={() => resetTo({ name: 'Welcome' })}
            onOpenToursList={() => push({ name: 'ToursList' })}
            onOpenTourDetail={(tour) =>
              push({ name: 'TourDetail', tour, initialMode: 'overview' })
            }
            onOpenTourCompletion={(tour) =>
              push({ name: 'TourCompletion', tour })
            }
            onOpenMap={() => push({ name: 'MuseumMap', mode: 'tourPreview' })}
            onOpenActiveTourMap={(tour, focusExhibitCode) =>
              push({
                name: 'MuseumMap',
                mode: 'activeTour',
                tour,
                focusExhibitCode,
              })
            }
            onOpenSearchCatalog={() =>
              push({ name: 'Catalog', autoFocusSearch: true })
            }
            onOpenScanner={() => resetTo({ name: 'Scanner' })}
            onOpenExhibit={openExhibit}
            onSelectTab={handleTabSelect}
          />
        );
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {renderScreen()}
      {!HIDE_MINI_PLAYER_ROUTES.has(current.name) && (
        <MiniAudioPlayer
          hasBottomTabBar={TAB_BAR_ROUTES.has(current.name)}
          onOpenFullPlayer={openAudioPlayer}
        />
      )}
    </View>
  );
}
