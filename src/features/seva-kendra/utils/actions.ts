import { Alert, Linking, Share } from 'react-native';

/** Opens the phone dialer. Does not place the call by itself. */
export async function openDialer(phone: string | null | undefined) {
  if (!phone) return;
  const digits = phone.replace(/[^\d+]/g, '');
  try {
    await Linking.openURL(`tel:${digits}`);
  } catch {
    Alert.alert('कॉल नहीं हो सकी', 'इस डिवाइस पर फ़ोन डायलर उपलब्ध नहीं है।');
  }
}

/** Opens Google Maps (or any maps app / browser) with directions to the destination. */
export async function openDirections(latitude: number, longitude: number) {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('रास्ता नहीं खुल सका', 'कोई मैप ऐप या ब्राउज़र नहीं मिला।');
  }
}

export async function shareText(message: string) {
  try {
    await Share.share({ message });
  } catch {
    // user dismissed / unsupported – ignore
  }
}

export function formatDistance(km: number | undefined, unit: string) {
  if (km === undefined) return '';
  return km < 1 ? `${Math.round(km * 1000)} मी` : `${km.toFixed(1)} ${unit}`;
}

export function formatDate(iso: string | null | undefined, lang: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(lang.startsWith('en') ? 'en-IN' : 'hi-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
