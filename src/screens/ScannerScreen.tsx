import React, { useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Svg, { Circle } from 'react-native-svg';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  getActiveTourId,
  getExhibitByCode,
  getTourStopsWithExhibits,
  loadAppSettings,
  parseExhibitQrOrCode,
  ROOM_METADATA,
  type ExhibitWithState,
} from '../db';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { BottomTabBar, type BottomTabKey } from '../components/BottomTabBar';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface ScannerScreenProps {
  onExhibitIdentified: (exhibitCode: string) => void;
  onSelectTab: (tab: BottomTabKey) => void;
}

interface IdentifiedResult {
  exhibit: ExhibitWithState;
  tourStopLabel: string | null;
  isOutOfTour: boolean;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['QR', '0', 'DEL'],
] as const;

export function ScannerScreen({
  onExhibitIdentified,
  onSelectTab,
}: ScannerScreenProps) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();

  const [mode, setMode] = useState<'qr' | 'manual'>('qr');
  const [torchOn, setTorchOn] = useState<boolean>(false);

  // QR scan state (idle -> invalid [Màn 32] OR identified [Màn 35])
  const [qrState, setQrState] = useState<'scanning' | 'invalid' | 'identified'>('scanning');
  const [qrErrorMsg, setQrErrorMsg] = useState<string>('Mã này không thuộc bảo tàng.');
  const [identified, setIdentified] = useState<IdentifiedResult | null>(null);

  // Manual code keypad state (Màn 33 invalid / Màn 34 valid)
  const [digits, setDigits] = useState<string>('001');
  const [manualError, setManualError] = useState<string | null>(null);

  const formattedCode = `EX-${digits}`;

  const triggerScanVibration = async () => {
    try {
      const prefs = await loadAppSettings();
      if (prefs.vibrateOnScan) {
        Vibration.vibrate(55);
      }
    } catch {
      // ignore on devices without vibrator
    }
  };

  const lookupWithTourContext = async (
    exhibit: ExhibitWithState
  ): Promise<IdentifiedResult> => {
    const activeTourId = await getActiveTourId();
    if (!activeTourId) {
      return { exhibit, tourStopLabel: null, isOutOfTour: false };
    }
    const stops = await getTourStopsWithExhibits(activeTourId);
    const match = stops.find((s) => s.code === exhibit.code);
    if (match) {
      return {
        exhibit,
        tourStopLabel: `Điểm ${match.stopOrder}/${stops.length}`,
        isOutOfTour: false,
      };
    }
    return {
      exhibit,
      tourStopLabel: 'Ngoài tuyến đang chọn',
      isOutOfTour: true,
    };
  };

  const handleQrPayload = async (raw: string) => {
    const parsed = parseExhibitQrOrCode(raw);
    if (!parsed.valid || !parsed.code) {
      setQrErrorMsg('Mã này không thuộc bảo tàng.');
      setIdentified(null);
      setQrState('invalid');
      return;
    }

    const found = await getExhibitByCode(parsed.code);
    if (!found) {
      setQrErrorMsg(`Không tìm thấy hiện vật ${parsed.code}.`);
      setIdentified(null);
      setQrState('invalid');
      return;
    }

    await triggerScanVibration();
    const res = await lookupWithTourContext(found);
    setIdentified(res);
    setQrState('identified');
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (qrState !== 'scanning') return;
    handleQrPayload(data).catch(() => {
      setQrErrorMsg('Không đọc được mã QR. Vui lòng thử lại.');
      setQrState('invalid');
    });
  };

  const resetQrScan = () => {
    setIdentified(null);
    setQrState('scanning');
  };

  const handleRequestCamera = async () => {
    if (permission && !permission.canAskAgain) {
      Linking.openSettings();
      return;
    }
    await requestPermission();
  };

  // Custom numeric keypad press handler (Màn 33 & Màn 34)
  const handleKeyPress = (key: string) => {
    if (key === 'QR') {
      setMode('qr');
      resetQrScan();
      return;
    }
    if (key === 'DEL') {
      setDigits((prev) => prev.slice(0, -1));
      setManualError(null);
      return;
    }
    setDigits((prev) => (prev.length < 3 ? prev + key : prev));
    setManualError(null);
  };

  const handleManualOpen = async () => {
    if (digits.length === 0) {
      setManualError('Vui lòng nhập mã hiện vật (ví dụ EX-001).');
      return;
    }
    const candidate = `EX-${digits.padStart(3, '0')}`;
    const found = await getExhibitByCode(candidate);
    if (!found) {
      setManualError(`Không tìm thấy hiện vật ${formattedCode}.`);
      return;
    }
    await triggerScanVibration();
    setManualError(null);
    onExhibitIdentified(found.code);
  };

  const hasCameraPermission = Boolean(permission?.granted);

  const reticleColor =
    qrState === 'invalid'
      ? '#E07A67'
      : qrState === 'identified'
        ? '#34D399'
        : COLORS.goldPrimary;

  return (
    <View style={styles.root}>
      {/* Top Brand Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <DauVietLogo size={42} showWordmark />
        <OfflineBadge />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Nhận diện hiện vật</Text>
        <View style={styles.goldBar} />

        {/* Segmented Mode Switcher: Quét QR | Nhập mã tay */}
        <View style={styles.modeSwitch}>
          <Pressable
            onPress={() => {
              setMode('qr');
              resetQrScan();
            }}
            style={[styles.modeBtn, mode === 'qr' && styles.modeBtnActive]}
          >
            <MaterialCommunityIcons
              name="qrcode-scan"
              size={18}
              color={mode === 'qr' ? COLORS.goldPrimary : COLORS.textSecondary}
            />
            <Text
              style={[styles.modeText, mode === 'qr' && styles.modeTextActive]}
            >
              Quét QR
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setMode('manual');
              setManualError(null);
            }}
            style={[styles.modeBtn, mode === 'manual' && styles.modeBtnActive]}
          >
            <MaterialCommunityIcons
              name="keyboard-outline"
              size={20}
              color={
                mode === 'manual' ? COLORS.goldPrimary : COLORS.textSecondary
              }
            />
            <Text
              style={[
                styles.modeText,
                mode === 'manual' && styles.modeTextActive,
              ]}
            >
              Nhập mã tay
            </Text>
          </Pressable>
        </View>

        {mode === 'qr' ? (
          hasCameraPermission ? (
            /* MÀN 30 (Scanning), MÀN 32 (Invalid QR), MÀN 35 (Identified) */
            <View>
              <View style={styles.cameraFrame}>
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  enableTorch={torchOn}
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={
                    qrState === 'scanning' ? handleBarcodeScanned : undefined
                  }
                />

                {/* Torch Button */}
                <Pressable
                  onPress={() => setTorchOn((t) => !t)}
                  style={[styles.torchBtn, torchOn && styles.torchBtnActive]}
                >
                  <MaterialCommunityIcons
                    name={torchOn ? 'flashlight' : 'flashlight-off'}
                    size={20}
                    color={torchOn ? COLORS.textOnGold : COLORS.textPrimary}
                  />
                </Pressable>

                {/* 4 Reticle Corners (Gold = Scanning, Red = Màn 32, Green = Màn 35) */}
                <View style={styles.reticleBox} pointerEvents="none">
                  <View
                    style={[
                      styles.corner,
                      styles.cornerTL,
                      { borderColor: reticleColor },
                    ]}
                  />
                  <View
                    style={[
                      styles.corner,
                      styles.cornerTR,
                      { borderColor: reticleColor },
                    ]}
                  />
                  <View
                    style={[
                      styles.corner,
                      styles.cornerBL,
                      { borderColor: reticleColor },
                    ]}
                  />
                  <View
                    style={[
                      styles.corner,
                      styles.cornerBR,
                      { borderColor: reticleColor },
                    ]}
                  />
                </View>
              </View>

              {/* State 1: Scanning (Màn 30) */}
              {qrState === 'scanning' && (
                <View>
                  <Text style={styles.scanHeading}>Đưa mã QR vào trong khung</Text>
                  <Text style={styles.scanSub}>
                    Mã nằm trên nhãn cạnh hiện vật.
                  </Text>

                  <Pressable
                    onPress={() => setMode('manual')}
                    style={({ pressed }) => [
                      styles.manualSwitchBtn,
                      pressed && { backgroundColor: COLORS.tealHighlight },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="keyboard-outline"
                      size={22}
                      color={COLORS.textPrimary}
                    />
                    <Text style={styles.manualSwitchText}>Nhập mã thủ công</Text>
                  </Pressable>

                  {/* Demo helper pills so group can also test Màn 35 & Màn 32 without paper QR */}
                  <View style={styles.demoRow}>
                    <Pressable
                      onPress={() => handleQrPayload('MUSEUM:EX-001')}
                      style={styles.demoPill}
                    >
                      <Text style={styles.demoPillText}>Thử QR EX-001</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleQrPayload('https://invalid.qr/xyz')}
                      style={styles.demoPill}
                    >
                      <Text style={styles.demoPillText}>Thử QR lỗi</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {/* State 2: Invalid QR Card (Màn 32) */}
              {qrState === 'invalid' && (
                <View style={styles.resultCard}>
                  <Feather
                    name="alert-triangle"
                    size={30}
                    color="#E07A67"
                    style={{ marginBottom: 8 }}
                  />
                  <Text style={styles.invalidTitle}>Mã QR không hợp lệ</Text>
                  <Text style={styles.invalidSub}>{qrErrorMsg}</Text>

                  <Pressable
                    onPress={resetQrScan}
                    style={({ pressed }) => [
                      styles.goldBtn,
                      pressed && { backgroundColor: COLORS.goldPressed },
                    ]}
                  >
                    <Feather name="refresh-cw" size={18} color={COLORS.textOnGold} />
                    <Text style={styles.goldBtnText}>Quét lại</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      resetQrScan();
                      setMode('manual');
                    }}
                    style={({ pressed }) => [styles.textLinkBtn, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={styles.underlineLink}>Nhập mã thủ công</Text>
                  </Pressable>
                </View>
              )}

              {/* State 3: Identified Exhibit Card (Màn 35) */}
              {qrState === 'identified' && identified && (
                <View style={styles.resultCardLeft}>
                  <View style={styles.identifiedHeader}>
                    <View style={styles.checkBadge}>
                      <Feather name="check" size={15} color="#FFFFFF" />
                    </View>
                    <Text style={styles.identifiedHeaderText}>Đã nhận diện</Text>
                  </View>

                  <View style={styles.identifiedBody}>
                    {EXHIBIT_IMAGES[identified.exhibit.imageKey] && (
                      <Image
                        source={EXHIBIT_IMAGES[identified.exhibit.imageKey]}
                        style={styles.identifiedThumb}
                        resizeMode="cover"
                      />
                    )}
                    <View style={styles.identifiedDivider} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.identifiedTitle} numberOfLines={2}>
                        {identified.exhibit.title}
                      </Text>
                      <Text style={styles.identifiedSub}>
                        {identified.exhibit.code}  •  {' '}
                        {ROOM_METADATA[identified.exhibit.room]?.shortTitle.replace(
                          /^Phòng\s+/i,
                          ''
                        ) ?? identified.exhibit.room}
                      </Text>
                      {identified.tourStopLabel && (
                        <Text
                          style={[
                            styles.identifiedStopTag,
                            identified.isOutOfTour && { color: '#F59E0B' },
                          ]}
                        >
                          {identified.tourStopLabel}
                        </Text>
                      )}
                    </View>
                  </View>

                  <Pressable
                    onPress={() => {
                      const code = identified.exhibit.code;
                      resetQrScan();
                      onExhibitIdentified(code);
                    }}
                    style={({ pressed }) => [
                      styles.goldBtn,
                      pressed && { backgroundColor: COLORS.goldPressed },
                    ]}
                  >
                    <Text style={styles.goldBtnText}>Xem hiện vật</Text>
                    <Feather name="arrow-right" size={18} color={COLORS.textOnGold} />
                  </Pressable>

                  <Pressable
                    onPress={resetQrScan}
                    style={({ pressed }) => [styles.textLinkBtn, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={styles.rescanLink}>Quét lại</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ) : (
            /* MÀN 31: Camera Permission Denied / Prompt */
            <View style={styles.permContainer}>
              <View style={styles.medallionWrap}>
                <Svg width={176} height={176} viewBox="0 0 180 180">
                  <Circle
                    cx="90"
                    cy="90"
                    r="86"
                    stroke="rgba(221, 168, 83, 0.22)"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                    fill="rgba(18, 42, 46, 0.45)"
                  />
                  <Circle
                    cx="90"
                    cy="90"
                    r="66"
                    stroke={COLORS.goldPrimary}
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    fill="rgba(16, 36, 40, 0.72)"
                  />
                  <Circle
                    cx="90"
                    cy="90"
                    r="52"
                    stroke={COLORS.goldPrimary}
                    strokeWidth="2"
                    fill="#122B2F"
                  />
                </Svg>
                <View style={styles.camOffCenter}>
                  <Feather
                    name="camera-off"
                    size={44}
                    color={COLORS.goldPrimary}
                  />
                </View>
              </View>

              <Text style={styles.permTitle}>Chưa có quyền camera</Text>
              <Text style={styles.permSub}>
                Cho phép Dấu Việt dùng camera để quét mã trên nhãn hiện vật.
              </Text>

              <Pressable
                onPress={handleRequestCamera}
                style={({ pressed }) => [
                  styles.goldBtn,
                  pressed && { backgroundColor: COLORS.goldPressed },
                ]}
              >
                <Text style={styles.goldBtnText}>
                  {permission && !permission.canAskAgain
                    ? 'Mở cài đặt'
                    : 'Cấp quyền camera'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setMode('manual')}
                style={({ pressed }) => [
                  styles.permOutlineBtn,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text style={styles.permOutlineText}>Nhập mã thủ công</Text>
              </Pressable>
            </View>
          )
        ) : (
          /* MÀN 33 (Error) & MÀN 34 (Valid): Custom Luxury Museum Numeric Keypad */
          <View>
            <Text style={styles.inputLabel}>Mã hiện vật</Text>

            <View
              style={[
                styles.codeDisplayBox,
                manualError
                  ? styles.codeDisplayError
                  : styles.codeDisplayValid,
              ]}
            >
              <Text style={styles.codeDisplayText}>{formattedCode}</Text>
              {digits.length > 0 && (
                <Pressable
                  onPress={() => {
                    setDigits('');
                    setManualError(null);
                  }}
                  hitSlop={12}
                >
                  <Feather name="x" size={22} color={COLORS.textSecondary} />
                </Pressable>
              )}
            </View>

            {manualError ? (
              <View style={styles.manualErrRow}>
                <Feather name="alert-circle" size={17} color="#E07A67" />
                <Text style={styles.manualErrText}>{manualError}</Text>
              </View>
            ) : (
              <Text style={styles.manualHint}>
                Nhập mã in cạnh hiện vật, ví dụ EX-001 đến EX-030.
              </Text>
            )}

            <Pressable
              onPress={handleManualOpen}
              style={({ pressed }) => [
                manualError ? styles.mutedSubmitBtn : styles.goldBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text
                style={
                  manualError ? styles.mutedSubmitText : styles.goldBtnText
                }
              >
                Mở hiện vật
              </Text>
              {!manualError && (
                <Feather name="arrow-right" size={19} color={COLORS.textOnGold} />
              )}
            </Pressable>

            {/* Custom 4x3 Numeric Keypad matching Màn 33 & Màn 34 */}
            <View style={styles.keypadGrid}>
              {KEYPAD_ROWS.map((row, rIdx) => (
                <View key={rIdx} style={styles.keypadRow}>
                  {row.map((key) => (
                    <Pressable
                      key={key}
                      onPress={() => handleKeyPress(key)}
                      style={({ pressed }) => [
                        styles.keyBtn,
                        pressed && styles.keyBtnPressed,
                      ]}
                    >
                      {key === 'QR' ? (
                        <MaterialCommunityIcons
                          name="qrcode-scan"
                          size={23}
                          color={COLORS.textPrimary}
                        />
                      ) : key === 'DEL' ? (
                        <Feather name="delete" size={23} color={COLORS.textPrimary} />
                      ) : (
                        <Text style={styles.keyText}>{key}</Text>
                      )}
                    </Pressable>
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <BottomTabBar activeTab="scanner" onSelectTab={onSelectTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingBottom: 8,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 20,
  },
  pageTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 28,
    color: COLORS.textPrimary,
  },
  goldBar: {
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 6,
    marginBottom: 14,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 4,
    marginBottom: 16,
  },
  modeBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  modeBtnActive: {
    backgroundColor: COLORS.tealSurface,
  },
  modeText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
    color: COLORS.textSecondary,
  },
  modeTextActive: {
    fontFamily: FONTS.sansBold,
    color: COLORS.textPrimary,
  },
  cameraFrame: {
    width: '100%',
    height: 300,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    backgroundColor: '#12181A',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  torchBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(11, 15, 16, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  torchBtnActive: {
    backgroundColor: COLORS.goldPrimary,
    borderColor: COLORS.goldPrimary,
  },
  reticleBox: {
    width: 210,
    height: 210,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 34,
    height: 34,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3.5,
    borderLeftWidth: 3.5,
    borderTopLeftRadius: 12,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3.5,
    borderRightWidth: 3.5,
    borderTopRightRadius: 12,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3.5,
    borderLeftWidth: 3.5,
    borderBottomLeftRadius: 12,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3.5,
    borderRightWidth: 3.5,
    borderBottomRightRadius: 12,
  },
  scanHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 21,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 5,
  },
  scanSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  manualSwitchBtn: {
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  manualSwitchText: {
    fontFamily: FONTS.sansBold,
    fontSize: 15.5,
    color: COLORS.textPrimary,
  },
  demoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
  },
  demoPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  demoPillText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  resultCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 18,
    alignItems: 'center',
  },
  resultCardLeft: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
  },
  invalidTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    color: COLORS.textPrimary,
    marginBottom: 4,
    textAlign: 'center',
  },
  invalidSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  identifiedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  checkBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identifiedHeaderText: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textPrimary,
  },
  identifiedBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  identifiedThumb: {
    width: 96,
    height: 68,
    borderRadius: RADII.md,
    backgroundColor: '#161D1F',
  },
  identifiedDivider: {
    width: 1,
    height: 62,
    backgroundColor: COLORS.borderSubtle,
  },
  identifiedTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 17,
    lineHeight: 22,
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  identifiedSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  identifiedStopTag: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.goldPrimary,
    marginTop: 4,
  },
  goldBtn: {
    width: '100%',
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  goldBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16,
    color: COLORS.textOnGold,
  },
  mutedSubmitBtn: {
    width: '100%',
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: '#363E42',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mutedSubmitText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 16,
    color: '#A0A9AC',
  },
  textLinkBtn: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 4,
  },
  underlineLink: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },
  rescanLink: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
    color: COLORS.textSecondary,
  },
  permContainer: {
    alignItems: 'center',
    paddingTop: 18,
  },
  medallionWrap: {
    width: 176,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  camOffCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 26,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 10,
  },
  permSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 14,
    marginBottom: 24,
  },
  permOutlineBtn: {
    width: '100%',
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  permOutlineText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  inputLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  codeDisplayBox: {
    height: 60,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  codeDisplayValid: {
    borderColor: COLORS.goldPrimary,
  },
  codeDisplayError: {
    borderColor: '#E07A67',
  },
  codeDisplayText: {
    fontFamily: FONTS.serifBold,
    fontSize: 28,
    letterSpacing: 1.4,
    color: COLORS.textPrimary,
  },
  manualHint: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    color: COLORS.textMuted,
    marginBottom: 14,
  },
  manualErrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  manualErrText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: '#E07A67',
    flex: 1,
  },
  keypadGrid: {
    marginTop: 18,
    gap: 10,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 10,
  },
  keyBtn: {
    flex: 1,
    height: 62,
    borderRadius: RADII.md,
    backgroundColor: '#161C1F',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBtnPressed: {
    backgroundColor: '#242F33',
  },
  keyText: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 26,
    color: COLORS.textPrimary,
  },
});
