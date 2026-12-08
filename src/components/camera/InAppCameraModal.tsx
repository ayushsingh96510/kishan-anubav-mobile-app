import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { type CapturedPhotoResult, ImagePickerService } from '@/services/camera.service';
import { type CameraType, CameraView, type FlashMode, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import {
  Camera,
  Check,
  Crop,
  RefreshCw,
  RotateCcw,
  Settings,
  X,
  Zap,
  ZapOff,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  type LayoutChangeEvent,
  Linking,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type { CapturedPhotoResult };

type ModalStep = 'capture' | 'preview' | 'crop';
type DragHandle = 'move' | 'tl' | 'tr' | 'bl' | 'br';

type NormalizedRect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type InAppCameraModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: (photo: CapturedPhotoResult) => void;
};

const DEFAULT_CROP: NormalizedRect = { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
const FULL_CROP: NormalizedRect = { x: 0, y: 0, w: 1, h: 1 };
const MIN_CROP_FRACTION = 0.15;
const FLASH_ORDER: FlashMode[] = ['off', 'on', 'auto'];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function computeUpdatedCrop(
  start: NormalizedRect,
  handle: DragHandle,
  dx: number,
  dy: number
): NormalizedRect {
  if (handle === 'move') {
    return {
      x: clamp(start.x + dx, 0, 1 - start.w),
      y: clamp(start.y + dy, 0, 1 - start.h),
      w: start.w,
      h: start.h,
    };
  }

  const right = start.x + start.w;
  const bottom = start.y + start.h;
  const adjustLeft = handle === 'tl' || handle === 'bl';
  const adjustTop = handle === 'tl' || handle === 'tr';

  const x = adjustLeft ? clamp(start.x + dx, 0, right - MIN_CROP_FRACTION) : start.x;
  const y = adjustTop ? clamp(start.y + dy, 0, bottom - MIN_CROP_FRACTION) : start.y;
  const w = adjustLeft ? right - x : clamp(start.w + dx, MIN_CROP_FRACTION, 1 - start.x);
  const h = adjustTop ? bottom - y : clamp(start.h + dy, MIN_CROP_FRACTION, 1 - start.y);

  return { x, y, w, h };
}

function fitImageToStage(
  imageWidth: number,
  imageHeight: number,
  stageWidth: number,
  stageHeight: number
): Rect {
  if (imageWidth <= 0 || imageHeight <= 0 || stageWidth <= 0 || stageHeight <= 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  const imageAspect = imageWidth / imageHeight;
  const stageAspect = stageWidth / stageHeight;

  let width: number;
  let height: number;
  if (imageAspect > stageAspect) {
    width = stageWidth;
    height = stageWidth / imageAspect;
  } else {
    height = stageHeight;
    width = stageHeight * imageAspect;
  }

  return {
    x: (stageWidth - width) / 2,
    y: (stageHeight - height) / 2,
    width,
    height,
  };
}

export default function InAppCameraModal({
  visible,
  onClose,
  onConfirm,
}: InAppCameraModalProps) {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();
  const c = Colors.light;

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const [step, setStep] = useState<ModalStep>('capture');
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isCropping, setIsCropping] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhotoResult | null>(null);
  const [croppedPhoto, setCroppedPhoto] = useState<CapturedPhotoResult | null>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [crop, setCrop] = useState<NormalizedRect>(DEFAULT_CROP);

  const cropRef = useRef<NormalizedRect>(DEFAULT_CROP);
  const dragStartCropRef = useRef<NormalizedRect>(DEFAULT_CROP);
  const dispRectRef = useRef<Rect>({ x: 0, y: 0, width: 0, height: 0 });

  const dispRect = useMemo(() => {
    if (!capturedPhoto) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }
    return fitImageToStage(
      capturedPhoto.width,
      capturedPhoto.height,
      stageSize.width,
      stageSize.height
    );
  }, [capturedPhoto, stageSize.height, stageSize.width]);

  useEffect(() => {
    cropRef.current = crop;
  }, [crop]);

  useEffect(() => {
    dispRectRef.current = dispRect;
  }, [dispRect]);

  useEffect(() => {
    if (visible) {
      setStep('capture');
      setFacing('back');
      setFlash('off');
      setIsCameraReady(false);
      setIsCapturing(false);
      setIsCropping(false);
      setCapturedPhoto(null);
      setCroppedPhoto(null);
      setCrop(DEFAULT_CROP);
    }
  }, [visible]);

  const cleanupDraftPhotos = useCallback(
    (keepUri?: string) => {
      if (capturedPhoto?.uri && capturedPhoto.uri !== keepUri) {
        ImagePickerService.deleteTempImageFile(capturedPhoto.uri);
      }
      if (croppedPhoto?.uri && croppedPhoto.uri !== keepUri) {
        ImagePickerService.deleteTempImageFile(croppedPhoto.uri);
      }
    },
    [capturedPhoto?.uri, croppedPhoto?.uri]
  );

  const handleClose = useCallback(() => {
    cleanupDraftPhotos();
    setCapturedPhoto(null);
    setCroppedPhoto(null);
    setStep('capture');
    onClose();
  }, [cleanupDraftPhotos, onClose]);

  const handleRetake = useCallback(() => {
    cleanupDraftPhotos();
    setCapturedPhoto(null);
    setCroppedPhoto(null);
    setCrop(DEFAULT_CROP);
    setIsCameraReady(false);
    setStep('capture');
  }, [cleanupDraftPhotos]);

  const handleCapture = async () => {
    if (!cameraRef.current || !isCameraReady || isCapturing) {
      return;
    }

    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.75,
        skipProcessing: false,
      });

      if (!photo?.uri) {
        throw new Error('Missing captured photo URI');
      }

      const result: CapturedPhotoResult = {
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
        mimeType: 'image/jpeg',
        fileSize: ImagePickerService.getImageFileSize(photo.uri),
      };

      setCapturedPhoto(result);
      setCroppedPhoto(null);
      setCrop(DEFAULT_CROP);
      setStep('preview');
    } catch (error) {
      console.log('In-app camera capture error:', error);
      Alert.alert(t('cameraModal.title'), t('cameraModal.captureFailed'));
    } finally {
      setIsCapturing(false);
    }
  };

  const handleApplyCrop = async () => {
    if (!capturedPhoto || isCropping) {
      return;
    }

    setIsCropping(true);
    try {
      const nextCropped = await ImagePickerService.cropCapturedImage(capturedPhoto.uri, {
        originX: crop.x * capturedPhoto.width,
        originY: crop.y * capturedPhoto.height,
        width: crop.w * capturedPhoto.width,
        height: crop.h * capturedPhoto.height,
      });

      if (croppedPhoto?.uri && croppedPhoto.uri !== nextCropped.uri) {
        ImagePickerService.deleteTempImageFile(croppedPhoto.uri);
      }

      setCroppedPhoto(nextCropped);
      setStep('preview');
    } catch (error) {
      console.log('In-app image crop error:', error);
      Alert.alert(t('cameraModal.cropTitle'), t('cameraModal.cropFailed'));
    } finally {
      setIsCropping(false);
    }
  };

  const handleUsePhoto = () => {
    const finalPhoto = croppedPhoto ?? capturedPhoto;
    if (!finalPhoto) {
      return;
    }

    cleanupDraftPhotos(finalPhoto.uri);
    setCapturedPhoto(null);
    setCroppedPhoto(null);
    setStep('capture');
    onConfirm(finalPhoto);
  };

  const handleCycleFlash = () => {
    const nextIndex = (FLASH_ORDER.indexOf(flash) + 1) % FLASH_ORDER.length;
    setFlash(FLASH_ORDER[nextIndex]);
  };

  const handleToggleFacing = () => {
    setFacing((prev) => (prev === 'back' ? 'front' : 'back'));
  };

  const handleStageLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setStageSize({ width, height });
  };

  const handleRequestClose = () => {
    if (isCapturing || isCropping) {
      return;
    }
    if (step === 'crop') {
      setStep('preview');
      return;
    }
    handleClose();
  };

  const [panResponders] = useState(() => {
    const createResponder = (handle: DragHandle) =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          dragStartCropRef.current = cropRef.current;
        },
        onPanResponderMove: (_, gestureState) => {
          const rect = dispRectRef.current;
          if (rect.width <= 0 || rect.height <= 0) {
            return;
          }
          const dx = gestureState.dx / rect.width;
          const dy = gestureState.dy / rect.height;
          setCrop(computeUpdatedCrop(dragStartCropRef.current, handle, dx, dy));
        },
      });

    return {
      move: createResponder('move'),
      tl: createResponder('tl'),
      tr: createResponder('tr'),
      bl: createResponder('bl'),
      br: createResponder('br'),
    };
  });

  const topPad = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 20
  );
  const bottomPad = Math.max(insets.bottom, 16);
  const activePhoto = croppedPhoto ?? capturedPhoto;

  const cropLeft = dispRect.x + crop.x * dispRect.width;
  const cropTop = dispRect.y + crop.y * dispRect.height;
  const cropWidth = crop.w * dispRect.width;
  const cropHeight = crop.h * dispRect.height;

  const renderPermissionState = () => {
    if (!permission) {
      return (
        <View style={[styles.centeredContainer, { backgroundColor: c.background }]}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      );
    }

    const canAskAgain = permission.canAskAgain;

    return (
      <View
        style={[
          styles.centeredContainer,
          { backgroundColor: c.background, paddingTop: topPad, paddingBottom: bottomPad },
        ]}
      >
        <View style={[styles.permissionCard, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={[styles.permissionIconCircle, { backgroundColor: c.primaryMuted }]}>
            <Camera size={32} color={c.primary} />
          </View>
          <Text style={[styles.permissionTitle, { color: c.text }]}>
            {t('cameraModal.permissionTitle')}
          </Text>
          <Text style={[styles.permissionBody, { color: c.textSecondary }]}>
            {t('cameraModal.permissionMessage')}
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => (canAskAgain ? void requestPermission() : void Linking.openSettings())}
            style={[styles.primaryPillButton, { backgroundColor: c.primary }]}
          >
            {canAskAgain ? (
              <Camera size={18} color="#FFFFFF" />
            ) : (
              <Settings size={18} color="#FFFFFF" />
            )}
            <Text style={styles.primaryPillText}>
              {canAskAgain ? t('cameraModal.grantPermission') : t('cameraModal.openSettings')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleClose}
            style={[styles.outlinePillButton, { borderColor: c.border }]}
          >
            <X size={18} color={c.primary} />
            <Text style={[styles.outlinePillText, { color: c.primary }]}>{t('cancel')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderCaptureStep = () => (
    <View style={styles.cameraContainer}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flash}
        mode="picture"
        mute
        onCameraReady={() => setIsCameraReady(true)}
        onMountError={(event) => {
          console.log('Camera mount error:', event.message);
          Alert.alert(t('cameraModal.title'), t('cameraModal.cameraError'));
        }}
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <View style={[styles.topOverlayBar, { paddingTop: topPad + Spacing.sm }]}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('cancel')}
            onPress={handleClose}
            style={styles.iconPillButton}
            activeOpacity={0.8}
          >
            <X size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.topRightControls}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Flash ${flash}`}
              onPress={handleCycleFlash}
              style={styles.flashPillButton}
              activeOpacity={0.8}
            >
              {flash === 'off' ? (
                <ZapOff size={18} color="#FFFFFF" />
              ) : (
                <Zap size={18} color={c.primaryContainer} />
              )}
              <Text style={styles.overlayLabel}>{flash.toUpperCase()}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Switch camera"
              onPress={handleToggleFacing}
              style={styles.iconPillButton}
              activeOpacity={0.8}
            >
              <RefreshCw size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.captureBottomBar, { paddingBottom: bottomPad + Spacing.md }]}>
          <Text style={styles.captureHintText}>{t('cameraModal.captureHint')}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('cameraModal.title')}
            onPress={() => void handleCapture()}
            disabled={!isCameraReady || isCapturing}
            activeOpacity={0.8}
            style={[
              styles.shutterOuter,
              { borderColor: '#FFFFFF', opacity: !isCameraReady ? 0.55 : 1 },
            ]}
          >
            {isCapturing ? (
              <ActivityIndicator size="small" color={c.primary} />
            ) : (
              <View style={[styles.shutterInner, { backgroundColor: c.primaryContainer }]} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderPreviewStep = () => (
    <View style={[styles.lightContainer, { backgroundColor: c.background }]}>
      <View
        style={[
          styles.modalHeader,
          { paddingTop: topPad + Spacing.xs, borderBottomColor: c.borderLight },
        ]}
      >
        <TouchableOpacity
          onPress={handleClose}
          style={[styles.headerActionButton, { backgroundColor: c.surfaceContainerLow }]}
          activeOpacity={0.8}
        >
          <X size={20} color={c.text} />
        </TouchableOpacity>
        <Text style={[styles.modalHeaderTitle, { color: c.text }]}>
          {t('cameraModal.previewTitle')}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.previewStage}>
        {activePhoto ? (
          <Image
            source={{ uri: activePhoto.uri }}
            style={styles.previewImage}
            contentFit="contain"
          />
        ) : null}
      </View>

      <View
        style={[
          styles.actionFooter,
          {
            paddingBottom: bottomPad + Spacing.sm,
            backgroundColor: c.surfaceContainerLowest,
            borderTopColor: c.borderLight,
          },
        ]}
      >
        <View style={styles.actionRow}>
          <TouchableOpacity
            onPress={handleRetake}
            activeOpacity={0.85}
            style={[styles.footerButton, styles.outlineFooterButton, { borderColor: c.border }]}
          >
            <RotateCcw size={18} color={c.primary} />
            <Text style={[styles.footerButtonText, { color: c.primary }]}>
              {t('cameraModal.retake')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setStep('crop')}
            activeOpacity={0.85}
            style={[styles.footerButton, { backgroundColor: c.primary }]}
          >
            <Crop size={18} color="#FFFFFF" />
            <Text style={[styles.footerButtonText, { color: '#FFFFFF' }]}>
              {t('cameraModal.crop')}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleUsePhoto}
          activeOpacity={0.85}
          style={[styles.confirmFullButton, { backgroundColor: c.secondary }]}
        >
          <Check size={20} color="#FFFFFF" />
          <Text style={styles.confirmFullText}>{t('cameraModal.usePhoto')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCropStep = () => (
    <View style={[styles.lightContainer, { backgroundColor: '#1B1C19' }]}>
      <View
        style={[
          styles.modalHeader,
          { paddingTop: topPad + Spacing.xs, borderBottomColor: 'rgba(255,255,255,0.12)' },
        ]}
      >
        <TouchableOpacity
          onPress={() => setStep('preview')}
          disabled={isCropping}
          style={[styles.headerActionButton, { backgroundColor: 'rgba(255,255,255,0.14)' }]}
          activeOpacity={0.8}
        >
          <X size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={[styles.modalHeaderTitle, { color: '#FFFFFF' }]}>
          {t('cameraModal.cropTitle')}
        </Text>
        <TouchableOpacity
          onPress={() => setCrop(FULL_CROP)}
          disabled={isCropping}
          style={styles.resetTextButton}
          activeOpacity={0.8}
        >
          <Text style={[styles.resetLabel, { color: c.primaryContainer }]}>
            {t('cameraModal.reset')}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.cropStage} onLayout={handleStageLayout}>
        {capturedPhoto && dispRect.width > 0 && dispRect.height > 0 ? (
          <>
            <Image
              source={{ uri: capturedPhoto.uri }}
              style={{
                position: 'absolute',
                left: dispRect.x,
                top: dispRect.y,
                width: dispRect.width,
                height: dispRect.height,
              }}
              contentFit="fill"
            />

            {/* Dimmed outer scrim relative to displayed image */}
            <View
              pointerEvents="none"
              style={[
                styles.cropScrim,
                {
                  left: dispRect.x,
                  top: dispRect.y,
                  width: dispRect.width,
                  height: Math.max(0, cropTop - dispRect.y),
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.cropScrim,
                {
                  left: dispRect.x,
                  top: cropTop + cropHeight,
                  width: dispRect.width,
                  height: Math.max(0, dispRect.y + dispRect.height - (cropTop + cropHeight)),
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.cropScrim,
                {
                  left: dispRect.x,
                  top: cropTop,
                  width: Math.max(0, cropLeft - dispRect.x),
                  height: cropHeight,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.cropScrim,
                {
                  left: cropLeft + cropWidth,
                  top: cropTop,
                  width: Math.max(0, dispRect.x + dispRect.width - (cropLeft + cropWidth)),
                  height: cropHeight,
                },
              ]}
            />

            {/* Draggable crop frame */}
            <View
              collapsable={false}
              {...panResponders.move.panHandlers}
              style={[
                styles.cropBox,
                {
                  left: cropLeft,
                  top: cropTop,
                  width: cropWidth,
                  height: cropHeight,
                  borderColor: c.primaryContainer,
                },
              ]}
            >
              <View style={[styles.gridLineV, { left: '33.33%' }]} pointerEvents="none" />
              <View style={[styles.gridLineV, { left: '66.66%' }]} pointerEvents="none" />
              <View style={[styles.gridLineH, { top: '33.33%' }]} pointerEvents="none" />
              <View style={[styles.gridLineH, { top: '66.66%' }]} pointerEvents="none" />
            </View>

            {/* Corner drag handles with 44x44 touch targets */}
            <View
              collapsable={false}
              {...panResponders.tl.panHandlers}
              style={[styles.cornerTouchTarget, { left: cropLeft - 22, top: cropTop - 22 }]}
            >
              <View style={[styles.cornerDot, { backgroundColor: c.primaryContainer }]} />
            </View>
            <View
              collapsable={false}
              {...panResponders.tr.panHandlers}
              style={[
                styles.cornerTouchTarget,
                { left: cropLeft + cropWidth - 22, top: cropTop - 22 },
              ]}
            >
              <View style={[styles.cornerDot, { backgroundColor: c.primaryContainer }]} />
            </View>
            <View
              collapsable={false}
              {...panResponders.bl.panHandlers}
              style={[
                styles.cornerTouchTarget,
                { left: cropLeft - 22, top: cropTop + cropHeight - 22 },
              ]}
            >
              <View style={[styles.cornerDot, { backgroundColor: c.primaryContainer }]} />
            </View>
            <View
              collapsable={false}
              {...panResponders.br.panHandlers}
              style={[
                styles.cornerTouchTarget,
                { left: cropLeft + cropWidth - 22, top: cropTop + cropHeight - 22 },
              ]}
            >
              <View style={[styles.cornerDot, { backgroundColor: c.primaryContainer }]} />
            </View>
          </>
        ) : (
          <ActivityIndicator size="large" color={c.primaryContainer} />
        )}
      </View>

      <View
        style={[
          styles.cropFooter,
          { paddingBottom: bottomPad + Spacing.sm, borderTopColor: 'rgba(255,255,255,0.12)' },
        ]}
      >
        <Pressable
          onPress={() => setStep('preview')}
          disabled={isCropping}
          style={[styles.footerButton, styles.cropCancelButton]}
        >
          <X size={18} color="#FFFFFF" />
          <Text style={[styles.footerButtonText, { color: '#FFFFFF' }]}>{t('cancel')}</Text>
        </Pressable>

        <TouchableOpacity
          onPress={() => void handleApplyCrop()}
          disabled={isCropping}
          activeOpacity={0.85}
          style={[styles.footerButton, { backgroundColor: c.secondary }]}
        >
          {isCropping ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Check size={18} color="#FFFFFF" />
          )}
          <Text style={[styles.footerButtonText, { color: '#FFFFFF' }]}>
            {t('cameraModal.applyCrop')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleRequestClose}
    >
      {!permission || !permission.granted
        ? renderPermissionState()
        : step === 'capture'
          ? renderCaptureStep()
          : step === 'crop'
            ? renderCropStep()
            : renderPreviewStep()}
    </Modal>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  permissionCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  permissionIconCircle: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionTitle: {
    ...Typography.h3,
    textAlign: 'center',
  },
  permissionBody: {
    ...Typography.body,
    textAlign: 'center',
  },
  primaryPillButton: {
    width: '100%',
    height: 48,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  primaryPillText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  outlinePillButton: {
    width: '100%',
    height: 48,
    borderRadius: Radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  outlinePillText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#0E0E0C',
  },
  topOverlayBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
  },
  topRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconPillButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(27, 28, 25, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashPillButton: {
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(27, 28, 25, 0.56)',
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  overlayLabel: {
    ...Typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  captureBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: 'rgba(27, 28, 25, 0.36)',
  },
  captureHintText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: Radius.full,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: Radius.full,
  },
  lightContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
  },
  headerActionButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 48,
    height: 48,
  },
  modalHeaderTitle: {
    ...Typography.h3,
    textAlign: 'center',
  },
  previewStage: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.xl,
  },
  actionFooter: {
    borderTopWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  footerButton: {
    flex: 1,
    height: 48,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
    paddingHorizontal: Spacing.md,
  },
  outlineFooterButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  footerButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  confirmFullButton: {
    width: '100%',
    height: 52,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  confirmFullText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  resetTextButton: {
    minWidth: 48,
    height: 48,
    paddingHorizontal: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  resetLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  cropStage: {
    flex: 1,
    margin: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cropScrim: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.56)',
  },
  cropBox: {
    position: 'absolute',
    borderWidth: 2,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  cornerTouchTarget: {
    position: 'absolute',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cornerDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  cropFooter: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  cropCancelButton: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'transparent',
  },
});
