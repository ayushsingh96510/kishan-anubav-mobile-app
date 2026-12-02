import { buildMockCentres, MOCK_HELPLINES } from '../mock/seva.mock';
import type { Helpline, NearbyParams, ReportPayload, ServiceCentre } from '../types/seva.types';
import { haversineKm } from '../utils/haversine';

/**
 * PROTOTYPE API – mirrors the planned backend contract:
 *   GET  /api/seva/nearby       -> getNearby
 *   GET  /api/seva/centres/:id  -> getCentreById
 *   GET  /api/seva/helplines    -> getHelplines
 *   GET  /api/seva/search       -> getNearby({ q })
 *   POST /api/seva/reports      -> postReport
 *   POST /api/seva/feedback     -> postFeedback
 * When the backend is ready, replace only the bodies below (use `api` from '@/shared/api').
 */

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Mock centres are generated around the last searched point, so detail pages can compute distance.
let lastAnchor = { latitude: 26.4499, longitude: 80.3319 };

function withDistance(centres: ServiceCentre[]): ServiceCentre[] {
  return centres.map((c) => ({
    ...c,
    distance: haversineKm(lastAnchor.latitude, lastAnchor.longitude, c.latitude, c.longitude),
  }));
}

export async function getNearby(p: NearbyParams): Promise<ServiceCentre[]> {
  await delay(450);
  lastAnchor = { latitude: p.latitude, longitude: p.longitude };
  const q = p.q?.trim().toLowerCase();
  const KEYWORDS: Record<string, string> = {
    CSC: 'csc सीएससी कॉमन सर्विस pm-kisan किसान e-kyc',
    KVK: 'kvk केवीके कृषि विज्ञान expert विशेषज्ञ',
    AGRI_OFFICE: 'कृषि कार्यालय agriculture office subsidy अनुदान',
    VETERINARY: 'veterinary vet पशु चिकित्सा hospital अस्पताल गाय भैंस',
    OTHER: 'soil मिट्टी जाँच seed बीज',
  };

  return withDistance(buildMockCentres(lastAnchor))
    .filter((c) => c.isActive)
    .filter((c) => !p.category || c.category === p.category)
    .filter((c) => (c.distance ?? Infinity) <= p.radius / 1000)
    .filter((c) => {
      if (!q) return true;
      const hay = `${c.name} ${c.description} ${c.services.join(' ')} ${KEYWORDS[c.category] ?? ''}`.toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    })
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
}

export async function getCentreById(id: string): Promise<ServiceCentre | null> {
  await delay(250);
  return withDistance(buildMockCentres(lastAnchor)).find((c) => c.id === id) ?? null;
}

export async function getHelplines(): Promise<Helpline[]> {
  await delay(300);
  return MOCK_HELPLINES;
}

export async function postReport(_payload: ReportPayload): Promise<{ success: true }> {
  await delay(600);
  return { success: true };
}

export async function postFeedback(_payload: { centreId: string; rating: number; comment?: string }) {
  await delay(400);
  return { success: true as const };
}
