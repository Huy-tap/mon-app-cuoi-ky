import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  WebView as RNWebView,
  type WebViewMessageEvent,
  type WebViewProps,
} from 'react-native-webview';
import {
  EXHIBIT_3D_MODELS,
  getModelHotspots,
  THREE_BUNDLE_ASSET,
  type ModelHotspot,
} from '../data/exhibitModels3d';
import { getExhibitByCode, type ExhibitWithState } from '../db';
import { audioManager, useAudioState } from '../services/audioManager';
import { buildMuseum3dHtml } from '../services/viewer3dHtml';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

type WebViewHandle = {
  injectJavaScript: (script: string) => void;
};

const WebView = RNWebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebViewHandle> }
>;

interface Exhibit3DViewerScreenProps {
  exhibitCode: string;
  onBack: () => void;
}

/**
 * Screens 38–42: Interactive 3D Artifact Viewer ("Khám phá 3D").
 * - Screen 38: Initial 3D view + "Chọn chi tiết để nghe" list
 * - Screen 39: 360° touch rotation & pinch zoom
 * - Screens 40–42: Focused hotspot zoom with golden leader line, "CHI TIẾT X/3" card,
 *   and real offline audio segment playback ("Nghe đoạn thuyết minh này").
 */
export function Exhibit3DViewerScreen({
  exhibitCode,
  onBack,
}: Exhibit3DViewerScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();
  const webViewRef = useRef<WebViewHandle | null>(null);

  const [exhibit, setExhibit] = useState<ExhibitWithState | null>(null);
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  const [viewerDirUri, setViewerDirUri] = useState<string | null>(null);
  const [statusText, setStatusText] = useState<string>('Đang nạp mô hình 3D ngoại tuyến...');
  const [progressPct, setProgressPct] = useState<number>(18);
  const [isModelReady, setIsModelReady] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<ModelHotspot | null>(null);

  const hotspots = useMemo(() => getModelHotspots(exhibitCode), [exhibitCode]);

  useEffect(() => {
    let cancelled = false;

    async function prepare3dScene() {
      try {
        const ex = await getExhibitByCode(exhibitCode);
        if (cancelled) return;
        setExhibit(ex);

        const modelModule = EXHIBIT_3D_MODELS[exhibitCode.toUpperCase()];
        if (!modelModule) {
          setErrorMsg(
            `Hiện vật ${exhibitCode} hiện chưa có tệp mô hình 3D (.glb).`
          );
          return;
        }

        if (Platform.OS === 'web') {
          setErrorMsg('Trình xem 3D ngoại tuyến chạy trực tiếp trên Android / iOS (Expo Go).');
          return;
        }

        const safeFolder = `museum3d_${exhibitCode.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
        const viewerDir = new Directory(Paths.cache, safeFolder);
        if (!viewerDir.exists) {
          viewerDir.create({ intermediates: true, idempotent: true });
        }

        // Write Three.js bundle once into cache
        setStatusText('Đang nạp công cụ dựng hình 3D ngoại tuyến...');
        setProgressPct(30);
        const threeFile = new File(viewerDir, 'three.js');
        if (!threeFile.exists) {
          const threeAsset = Asset.fromModule(THREE_BUNDLE_ASSET);
          await threeAsset.downloadAsync();
          if (!threeAsset.localUri) {
            throw new Error('Không tìm thấy three-bundle.txt');
          }
          const threeText = await new File(threeAsset.localUri).text();
          await threeFile.write(threeText);
        }

        if (cancelled) return;
        setStatusText(`Đang nạp mô hình 3D ${ex?.title ?? exhibitCode}...`);
        setProgressPct(62);

        const modelJsFile = new File(viewerDir, 'model.js');
        if (!modelJsFile.exists) {
          const glbAsset = Asset.fromModule(modelModule);
          await glbAsset.downloadAsync();
          if (!glbAsset.localUri) {
            throw new Error(`Không tìm thấy tệp mô hình ${exhibitCode}`);
          }
          const glbBase64 = await new File(glbAsset.localUri).base64();
          await modelJsFile.write(`window.__GLB_B64="${glbBase64}";`);
        }

        if (cancelled) return;
        setStatusText('Đang khởi tạo không gian WebGL 360°...');
        setProgressPct(86);

        const htmlFile = new File(viewerDir, 'index.html');
        await htmlFile.write(buildMuseum3dHtml(hotspots));

        if (cancelled) return;
        setViewerDirUri(viewerDir.uri);
        setViewerUri(htmlFile.uri);
      } catch (err: any) {
        if (!cancelled) {
          setErrorMsg(
            'Không thể tải mô hình 3D: ' + (err?.message ?? String(err))
          );
        }
      }
    }

    prepare3dScene();
    return () => {
      cancelled = true;
    };
  }, [exhibitCode, hotspots]);

  const handleWebViewMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data);
        if (msg.type === 'MODEL_LOADED') {
          setProgressPct(100);
          setIsModelReady(true);
        } else if (msg.type === 'HOTSPOT_SELECT') {
          const found = hotspots.find((h) => h.id === msg.id) ?? null;
          setSelectedHotspot(found);
        } else if (msg.type === 'ERROR') {
          setErrorMsg(msg.message || 'Lỗi không xác định khi dựng mô hình 3D');
        }
      } catch {
        // Ignore non-JSON messages
      }
    },
    [hotspots]
  );

  const handleSelectHotspotFromList = (hotspot: ModelHotspot) => {
    setSelectedHotspot(hotspot);
    webViewRef.current?.injectJavaScript(
      `window.__focusHotspot(${JSON.stringify(hotspot.id)}); true;`
    );
  };

  const handleCloseHotspot = () => {
    setSelectedHotspot(null);
    webViewRef.current?.injectJavaScript('window.__clearHotspot(); true;');
  };

  const handleResetView = () => {
    setSelectedHotspot(null);
    webViewRef.current?.injectJavaScript('window.__resetCamera(); true;');
  };

  const handlePlayHotspotNarration = async (hotspot: ModelHotspot) => {
    if (!exhibit) return;
    const isThisPlaying =
      audio.exhibit?.code === exhibit.code && audio.isPlaying;
    const targetSec = Math.max(
      0,
      Math.floor(hotspot.audioSeekRatio * exhibit.audioDurationSec)
    );

    if (audio.exhibit?.code === exhibit.code && isThisPlaying) {
      await audioManager.togglePlayPause(exhibit);
      return;
    }

    await audioManager.playExhibit(exhibit);
    setTimeout(() => {
      audioManager.seekTo(targetSec).catch(() => {});
    }, 260);
  };

  const isAudioPlayingThis =
    exhibit !== null &&
    audio.exhibit?.code === exhibit.code &&
    audio.isPlaying;

  return (
    <View style={styles.root}>
      {/* Fullscreen Interactive 3D WebView Canvas */}
      {viewerUri && !errorMsg && (
        <WebView
          ref={webViewRef}
          source={{ uri: viewerUri }}
          allowingReadAccessToURL={viewerDirUri ?? undefined}
          style={styles.webview}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
          scrollEnabled={false}
          overScrollMode="never"
          bounces={false}
          onMessage={handleWebViewMessage}
          onError={(e) =>
            setErrorMsg(
              'Lỗi WebView: ' + (e.nativeEvent?.description ?? 'Không xác định')
            )
          }
        />
      )}

      {/* Top Overlay Header (Screens 38–42): < Hiện vật | ↺ Đặt lại */}
      <View
        style={[styles.topOverlay, { paddingTop: insets.top + 8 }]}
        pointerEvents="box-none"
      >
        <View style={styles.navRow}>
          <Pressable
            onPress={onBack}
            hitSlop={12}
            style={({ pressed }) => [styles.navBackBtn, pressed && { opacity: 0.65 }]}
          >
            <Feather name="chevron-left" size={24} color={COLORS.textPrimary} />
            <Text style={styles.navBackText}>Hiện vật</Text>
          </Pressable>

          <Pressable
            onPress={handleResetView}
            hitSlop={12}
            style={({ pressed }) => [styles.navResetBtn, pressed && { opacity: 0.65 }]}
          >
            <Feather name="rotate-ccw" size={18} color={COLORS.textPrimary} />
            <Text style={styles.navResetText}>Đặt lại</Text>
          </Pressable>
        </View>

        <View style={styles.titleBlock} pointerEvents="none">
          <Text style={styles.overline}>
            {exhibitCode}  /  KHÁM PHÁ 3D
          </Text>
          <Text style={styles.title} numberOfLines={2}>
            {exhibit?.title ?? exhibitCode}
          </Text>
          <View style={styles.goldBar} />
        </View>
      </View>

      {/* Loading Overlay */}
      {!isModelReady && !errorMsg && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={COLORS.goldPrimary} />
            <Text style={styles.loadingTitle}>{statusText}</Text>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${progressPct}%` }]}
              />
            </View>
            <Text style={styles.loadingPct}>{progressPct}%</Text>
          </View>
        </View>
      )}

      {/* Error State */}
      {errorMsg && (
        <View style={styles.errorCard}>
          <Feather
            name="alert-triangle"
            size={28}
            color={COLORS.goldPrimary}
            style={{ marginBottom: 10 }}
          />
          <Text style={styles.errorTitle}>Không thể hiển thị mô hình 3D</Text>
          <Text style={styles.errorDesc}>{errorMsg}</Text>
          <Pressable onPress={onBack} style={styles.errorBackBtn}>
            <Text style={styles.errorBackText}>Quay lại hiện vật</Text>
          </Pressable>
        </View>
      )}

      {/* Bottom Interactive Sheet (Màn 38–39 List vs Màn 40–42 Hotspot Detail) */}
      {!errorMsg && (
        <View style={styles.bottomZone} pointerEvents="box-none">
          {/* Gesture Hint Strip (Screens 38–39) */}
          {!selectedHotspot && isModelReady && (
            <View style={styles.gestureHint} pointerEvents="none">
              <MaterialCommunityIcons
                name="gesture-swipe-horizontal"
                size={20}
                color={COLORS.textSecondary}
              />
              <Text style={styles.gestureHintText}>
                Kéo để xoay  •  Chụm để thu phóng
              </Text>
            </View>
          )}

          <View
            style={[
              styles.bottomSheet,
              { paddingBottom: Math.max(insets.bottom, 14) + 8 },
            ]}
          >
            <View style={styles.sheetHandle} />

            {selectedHotspot ? (
              /* MÀN 40, 41, 42: Focused Hotspot Detail Card */
              <View>
                <View style={styles.detailHeaderRow}>
                  <Text style={styles.detailOverline}>
                    CHI TIẾT {selectedHotspot.number}/{hotspots.length}
                  </Text>
                  <Pressable
                    onPress={handleCloseHotspot}
                    hitSlop={12}
                    style={({ pressed }) => [pressed && { opacity: 0.65 }]}
                  >
                    <Feather name="x" size={24} color={COLORS.textPrimary} />
                  </Pressable>
                </View>

                <Text style={styles.detailTitle}>{selectedHotspot.title}</Text>
                <Text style={styles.detailDesc}>
                  {selectedHotspot.description}
                </Text>

                {/* Gold Audio Narration Button */}
                <Pressable
                  onPress={() => handlePlayHotspotNarration(selectedHotspot)}
                  style={({ pressed }) => [
                    styles.audioCtaBtn,
                    pressed && { backgroundColor: COLORS.goldPressed },
                  ]}
                >
                  <Ionicons
                    name={isAudioPlayingThis ? 'pause-circle-outline' : 'headset-outline'}
                    size={22}
                    color={COLORS.textOnGold}
                  />
                  <Text style={styles.audioCtaText}>
                    {isAudioPlayingThis
                      ? 'Tạm dừng đoạn thuyết minh'
                      : 'Nghe đoạn thuyết minh này'}
                  </Text>
                </Pressable>
              </View>
            ) : (
              /* MÀN 38 & 39: Choose Hotspot List ("Chọn chi tiết để nghe") */
              <View>
                <Text style={styles.listHeading}>Chọn chi tiết để nghe</Text>
                {hotspots.map((hs, idx) => {
                  const isLast = idx === hotspots.length - 1;
                  return (
                    <Pressable
                      key={hs.id}
                      onPress={() => handleSelectHotspotFromList(hs)}
                      style={({ pressed }) => [
                        styles.hotspotRow,
                        !isLast && styles.hotspotRowBorder,
                        pressed && { opacity: 0.72 },
                      ]}
                    >
                      <View style={styles.hotspotBadge}>
                        <Text style={styles.hotspotBadgeText}>{hs.number}</Text>
                      </View>
                      <Text style={styles.hotspotRowTitle} numberOfLines={1}>
                        {hs.title}
                      </Text>
                      <Feather
                        name="headphones"
                        size={19}
                        color={COLORS.textSecondary}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B1214',
  },
  webview: {
    flex: 1,
    backgroundColor: '#0B1214',
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.xl,
    zIndex: 10,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  navBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  navBackText: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 19,
    color: COLORS.textPrimary,
  },
  navResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  navResetText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  titleBlock: {
    marginTop: 2,
  },
  overline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 1.8,
    color: COLORS.goldPrimary,
    marginBottom: 4,
  },
  title: {
    fontFamily: FONTS.serifBold,
    fontSize: 30,
    lineHeight: 37,
    color: COLORS.textPrimary,
  },
  goldBar: {
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 8,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    zIndex: 20,
  },
  loadingCard: {
    width: '88%',
    backgroundColor: 'rgba(17, 23, 26, 0.94)',
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    padding: 22,
    alignItems: 'center',
  },
  loadingTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginTop: 12,
    textAlign: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.goldPrimary,
  },
  loadingPct: {
    fontFamily: FONTS.sansBold,
    fontSize: 12.5,
    color: COLORS.goldPrimary,
    marginTop: 7,
  },
  errorCard: {
    position: 'absolute',
    top: '34%',
    left: 22,
    right: 22,
    backgroundColor: '#192023',
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    padding: 22,
    alignItems: 'center',
    zIndex: 25,
  },
  errorTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  errorBackBtn: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBackText: {
    fontFamily: FONTS.sansBold,
    fontSize: 14,
    color: COLORS.textOnGold,
  },
  bottomZone: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 15,
  },
  gestureHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  gestureHintText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  bottomSheet: {
    backgroundColor: 'rgba(17, 22, 25, 0.96)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: SPACING.xl,
    paddingTop: 10,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    marginBottom: 12,
  },
  listHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 21,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  hotspotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
  },
  hotspotRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  hotspotBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hotspotBadgeText: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
    color: COLORS.goldPrimary,
  },
  hotspotRowTitle: {
    flex: 1,
    fontFamily: FONTS.sansMedium,
    fontSize: 15.5,
    color: COLORS.textPrimary,
  },
  detailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailOverline: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
    letterSpacing: 1.4,
    color: COLORS.goldPrimary,
  },
  detailTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 26,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  detailDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  audioCtaBtn: {
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  audioCtaText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16,
    color: COLORS.textOnGold,
  },
});
