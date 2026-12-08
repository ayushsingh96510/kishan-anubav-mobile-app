import { envConfig } from '@/config';
import { endPoints } from '@/shared/api/endpoints';

export type ImageAnalysisResponse = {
  success: boolean;
  image_analysis?: {
    crop_name: string;
    scientific_name: string;
    crop_confidence: number;
    plant_part: string;
    visible_symptoms: string[];
    visible_damage: string[];
    severity: string;
  };
  question_text?: string;
  message?: string;
};


function resolveImageFileMeta(imageUri: string, mimeType?: string): { type: string; ext: string } {
  const normalizedMime = mimeType?.toLowerCase() === 'image/jpg'
    ? 'image/jpeg'
    : mimeType?.toLowerCase();

  if (normalizedMime === 'image/png' || imageUri.toLowerCase().endsWith('.png')) {
    return { type: 'image/png', ext: 'png' };
  }
  if (normalizedMime === 'image/webp' || imageUri.toLowerCase().endsWith('.webp')) {
    return { type: 'image/webp', ext: 'webp' };
  }

  return { type: normalizedMime || 'image/jpeg', ext: 'jpg' };
}

export async function analyzeImage(imageUri: string, mimeType?: string): Promise<ImageAnalysisResponse> {
  const { method, url } = endPoints.AI.IMAGE;
  // const fullUrl = API_BASE_URL + url;
  const fullUrl = envConfig.aiApiBaseUrl + url;

  // console.log('Analyzing image at ' + fullUrl + ' for chatId:', chatId);

  const formData = new FormData();
  const { type, ext } = resolveImageFileMeta(imageUri, mimeType);

  formData.append("file", {
    uri: imageUri,
    type,
    name: `image-${Date.now()}.${ext}`,
  } as any);

  // formData.append("thread_id", chatId);

  const response = await fetch(fullUrl, {
    method,
    headers: {
      "Accept": "application/json",
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.log('Image API Error:', errorText);
    return { success: false, message: errorText };
  }

  const result: ImageAnalysisResponse = await response.json();
  return result;
}
