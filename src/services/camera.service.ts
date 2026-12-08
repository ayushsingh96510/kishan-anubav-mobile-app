import { ImageFormat, Skia, type SkImage, type SkPaint, type SkSurface } from '@shopify/react-native-skia';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

export type CropRect = {
  originX: number;
  originY: number;
  width: number;
  height: number;
};

export type CapturedPhotoResult = {
  uri: string;
  width: number;
  height: number;
  mimeType: 'image/jpeg';
  fileSize?: number;
};

export type PickImageOptions = {
  allowsEditing?: boolean;
  quality?: number;
};

const checkOrRequestPermission = async (
  getPermission: () => Promise<ImagePicker.PermissionResponse>,
  requestPermission: () => Promise<ImagePicker.PermissionResponse>
) => {
  const existing = await getPermission();
  if (existing.granted) {
    return existing;
  }

  return requestPermission();
};

export const requestCameraPermission = async () => {
  const result = await checkOrRequestPermission(
    ImagePicker.getCameraPermissionsAsync,
    ImagePicker.requestCameraPermissionsAsync
  );
  return result.granted;
};

export const requestGalleryPermission = async () => {
  const result = await checkOrRequestPermission(
    ImagePicker.getMediaLibraryPermissionsAsync,
    ImagePicker.requestMediaLibraryPermissionsAsync
  );
  return result.granted;
};

const ensurePermission = async (
  getPermission: () => Promise<ImagePicker.PermissionResponse>,
  requestPermission: () => Promise<ImagePicker.PermissionResponse>,
  label: string
) => {
  const result = await checkOrRequestPermission(getPermission, requestPermission);
  if (!result.granted) {
    throw new Error(
      result.canAskAgain
        ? `${label} permission denied`
        : `${label} permission denied. Please enable ${label.toLowerCase()} access in device settings.`
    );
  }
};

export const pickFromCamera = async (options?: PickImageOptions) => {
  await ensurePermission(
    ImagePicker.getCameraPermissionsAsync,
    ImagePicker.requestCameraPermissionsAsync,
    'Camera'
  );

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: options?.allowsEditing ?? false,
    quality: options?.quality ?? 0.75,
  });

  if (result.canceled) {
    return null;
  }

  return result.assets?.[0] ?? null;
};

export const pickFromGallery = async (options?: PickImageOptions) => {
  await ensurePermission(
    ImagePicker.getMediaLibraryPermissionsAsync,
    ImagePicker.requestMediaLibraryPermissionsAsync,
    'Gallery'
  );

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: options?.allowsEditing ?? true,
    quality: options?.quality ?? 0.8,
  });

  if (result.canceled) {
    return null;
  }

  return result.assets?.[0] ?? null;
};

const MAX_CROP_OUTPUT_EDGE = 1600;
const CROP_JPEG_QUALITY = 75;

export const getImageFileSize = (uri: string): number | undefined => {
  try {
    const file = new File(uri);
    return file.size > 0 ? file.size : undefined;
  } catch {
    return undefined;
  }
};

export const deleteTempImageFile = (uri?: string | null) => {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore best-effort cleanup errors for cache files.
  }
};

export const cropCapturedImage = async (
  uri: string,
  rect: CropRect
): Promise<CapturedPhotoResult> => {
  const sourceFile = new File(uri);
  const bytes = await sourceFile.bytes();
  const skData = Skia.Data.fromBytes(bytes);
  const skImage = Skia.Image.MakeImageFromEncoded(skData);

  if (!skImage) {
    skData.dispose();
    throw new Error('Could not decode captured image for cropping.');
  }

  let surface: SkSurface | null = null;
  let paint: SkPaint | null = null;
  let snapshot: SkImage | null = null;

  try {
    const imgW = skImage.width();
    const imgH = skImage.height();
    const srcX = Math.max(0, Math.min(imgW - 1, Math.round(rect.originX)));
    const srcY = Math.max(0, Math.min(imgH - 1, Math.round(rect.originY)));
    const srcW = Math.max(1, Math.min(imgW - srcX, Math.round(rect.width)));
    const srcH = Math.max(1, Math.min(imgH - srcY, Math.round(rect.height)));

    const scale = Math.min(1, MAX_CROP_OUTPUT_EDGE / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    surface = Skia.Surface.Make(dstW, dstH);
    if (!surface) {
      throw new Error('Could not allocate surface for image crop.');
    }

    paint = Skia.Paint();
    const canvas = surface.getCanvas();
    canvas.drawImageRect(
      skImage,
      Skia.XYWHRect(srcX, srcY, srcW, srcH),
      Skia.XYWHRect(0, 0, dstW, dstH),
      paint
    );
    surface.flush();

    snapshot = surface.makeImageSnapshot();
    const encoded = snapshot.encodeToBytes(ImageFormat.JPEG, CROP_JPEG_QUALITY);

    const outFile = new File(Paths.cache, `camera-crop-${Date.now()}.jpg`);
    outFile.create({ intermediates: true, overwrite: true });
    outFile.write(encoded);

    return {
      uri: outFile.uri,
      width: dstW,
      height: dstH,
      mimeType: 'image/jpeg',
      fileSize: encoded.byteLength,
    };
  } finally {
    try {
      snapshot?.dispose();
    } catch {}
    try {
      paint?.dispose();
    } catch {}
    try {
      surface?.dispose();
    } catch {}
    try {
      skImage.dispose();
    } catch {}
    try {
      skData.dispose();
    } catch {}
  }
};

export const ImagePickerService = {
  pickFromCamera,
  pickFromGallery,
  cropCapturedImage,
  getImageFileSize,
  deleteTempImageFile,
};