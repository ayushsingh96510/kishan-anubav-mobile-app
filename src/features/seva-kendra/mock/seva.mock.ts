import type { GeoNode, Helpline, ServiceCentre } from '../types/seva.types';

/**
 * ALL DATA HERE IS SAMPLE DATA for the prototype.
 * Centres are generated around whatever location the app asks about, so the demo
 * always shows results (even on an emulator). Phone numbers are dummy.
 * Only the Kisan Call Centre helpline is a real entry (taken from the planning doc).
 */

const DUMMY_PHONE = '0000000000';
const KM_PER_DEG = 111;

function offset(lat: number, lng: number, dxKm: number, dyKm: number) {
  return {
    latitude: lat + dyKm / KM_PER_DEG,
    longitude: lng + dxKm / (KM_PER_DEG * Math.cos((lat * Math.PI) / 180)),
  };
}

type Seed = Pick<
  ServiceCentre,
  'id' | 'name' | 'category' | 'description' | 'block' | 'phone' | 'openingHours' | 'isVerified' | 'lastVerifiedAt' | 'services' | 'ownership'
> & { dx: number; dy: number };

const SEEDS: Seed[] = [
  // ---- CSC ----
  {
    id: 'sample_csc_1', name: 'उदाहरण CSC केंद्र – 1', category: 'CSC', description: 'सरकारी ऑनलाइन सेवाओं के लिए कॉमन सर्विस सेंटर',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 9 – शाम 6 (सोम–शनि)', isVerified: true, lastVerifiedAt: '2026-10-15',
    services: ['PM-किसान पंजीकरण / e-KYC सहायता', 'सरकारी योजना आवेदन सहायता', 'ऑनलाइन दस्तावेज़ सेवाएँ', 'बीमा आवेदन सहायता', 'डिजिटल प्रमाणपत्र'],
    ownership: 'GOVT', dx: 2, dy: 1.5,
  },
  {
    id: 'sample_csc_2', name: 'उदाहरण CSC केंद्र – 2', category: 'CSC', description: 'सरकारी ऑनलाइन सेवाओं के लिए कॉमन सर्विस सेंटर',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: null, isVerified: false, lastVerifiedAt: null,
    services: ['PM-किसान पंजीकरण / e-KYC सहायता', 'ऑनलाइन दस्तावेज़ सेवाएँ'],
    ownership: 'PRIVATE', dx: -6, dy: 4,
  },
  {
    id: 'sample_csc_3', name: 'उदाहरण CSC केंद्र – 3', category: 'CSC', description: 'सरकारी ऑनलाइन सेवाओं के लिए कॉमन सर्विस सेंटर',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 10 – शाम 5', isVerified: true, lastVerifiedAt: '2026-09-02',
    services: ['सरकारी योजना आवेदन सहायता', 'डिजिटल प्रमाणपत्र', 'बीमा आवेदन सहायता'],
    ownership: 'GOVT', dx: 14, dy: -9,
  },
  // ---- KVK ----
  {
    id: 'sample_kvk_1', name: 'उदाहरण कृषि विज्ञान केंद्र – 1', category: 'KVK', description: 'कृषि अनुसंधान, प्रशिक्षण और वैज्ञानिक खेती मार्गदर्शन',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 10 – शाम 5 (सोम–शुक्र)', isVerified: true, lastVerifiedAt: '2026-10-01',
    services: ['फसल रोग परामर्श', 'मिट्टी स्वास्थ्य मार्गदर्शन', 'फसल प्रबंधन', 'उर्वरक व पोषक तत्व मार्गदर्शन', 'किसान प्रशिक्षण', 'प्रदर्शन व कार्यशालाएँ'],
    ownership: 'GOVT', dx: 12, dy: 15,
  },
  {
    id: 'sample_kvk_2', name: 'उदाहरण कृषि विज्ञान केंद्र – 2', category: 'KVK', description: 'कृषि अनुसंधान, प्रशिक्षण और वैज्ञानिक खेती मार्गदर्शन',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 10 – शाम 5 (सोम–शुक्र)', isVerified: true, lastVerifiedAt: '2026-08-20',
    services: ['फसल रोग परामर्श', 'किसान प्रशिक्षण', 'मिट्टी स्वास्थ्य मार्गदर्शन'],
    ownership: 'GOVT', dx: -30, dy: 22,
  },
  // ---- Agriculture office ----
  {
    id: 'sample_agri_1', name: 'उदाहरण कृषि कार्यालय – ब्लॉक', category: 'AGRI_OFFICE', description: 'ब्लॉक स्तर का कृषि विभाग कार्यालय',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 10 – शाम 5 (सोम–शुक्र)', isVerified: true, lastVerifiedAt: '2026-10-10',
    services: ['PM-किसान सहायता', 'कृषि यंत्र अनुदान', 'बीज व उर्वरक संबंधी शिकायत', 'फसल बीमा सहायता', 'किसान पंजीकरण मार्गदर्शन'],
    ownership: 'GOVT', dx: 4, dy: -3,
  },
  {
    id: 'sample_agri_2', name: 'उदाहरण कृषि कार्यालय – ज़िला', category: 'AGRI_OFFICE', description: 'ज़िला स्तर का कृषि विभाग कार्यालय',
    block: 'उदाहरण ज़िला मुख्यालय', phone: DUMMY_PHONE, openingHours: 'सुबह 10 – शाम 5 (सोम–शुक्र)', isVerified: true, lastVerifiedAt: '2026-09-18',
    services: ['सरकारी कृषि योजनाएँ', 'कृषि यंत्र अनुदान', 'फसल बीमा सहायता'],
    ownership: 'GOVT', dx: 18, dy: 6,
  },
  {
    id: 'sample_agri_3', name: 'उदाहरण कृषि कार्यालय – तहसील', category: 'AGRI_OFFICE', description: 'तहसील स्तर का कृषि कार्यालय',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: null, isVerified: false, lastVerifiedAt: null,
    services: ['PM-किसान सहायता', 'बीज संबंधी शिकायत'],
    ownership: 'GOVT', dx: -20, dy: -15,
  },
  // ---- Veterinary ----
  {
    id: 'sample_vet_1', name: 'उदाहरण राजकीय पशु चिकित्सालय', category: 'VETERINARY', description: 'सरकारी पशु चिकित्सा केंद्र',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 8 – शाम 4; आपात स्थिति में फ़ोन करें', isVerified: true, lastVerifiedAt: '2026-10-22',
    services: ['पशु रोग परामर्श', 'टीकाकरण सेवाएँ', 'कृत्रिम गर्भाधान (जहाँ उपलब्ध)', 'पशु स्वास्थ्य केंद्र'],
    ownership: 'GOVT', dx: 1, dy: 6,
  },
  {
    id: 'sample_vet_2', name: 'उदाहरण पशु औषधालय', category: 'VETERINARY', description: 'पशु औषधालय',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 9 – दोपहर 2', isVerified: false, lastVerifiedAt: null,
    services: ['पशु रोग परामर्श', 'टीकाकरण सेवाएँ'],
    ownership: 'GOVT', dx: -9, dy: -7,
  },
  {
    id: 'sample_vet_3', name: 'उदाहरण निजी पशु क्लिनिक', category: 'VETERINARY', description: 'निजी पशु चिकित्सक',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 9 – रात 8', isVerified: true, lastVerifiedAt: '2026-07-30',
    services: ['पशु रोग परामर्श', 'कृत्रिम गर्भाधान (जहाँ उपलब्ध)'],
    ownership: 'PRIVATE', dx: 22, dy: 12,
  },
  {
    id: 'sample_vet_4', name: 'उदाहरण पशु स्वास्थ्य केंद्र', category: 'VETERINARY', description: 'पशु स्वास्थ्य केंद्र',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: null, isVerified: true, lastVerifiedAt: '2026-06-11',
    services: ['टीकाकरण सेवाएँ', 'पशु रोग परामर्श'],
    ownership: 'GOVT', dx: 40, dy: -20,
  },
  // ---- Other ----
  {
    id: 'sample_other_1', name: 'उदाहरण मिट्टी जाँच प्रयोगशाला', category: 'OTHER', description: 'मिट्टी परीक्षण प्रयोगशाला',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: 'सुबह 10 – शाम 5', isVerified: true, lastVerifiedAt: '2026-09-25',
    services: ['मिट्टी परीक्षण', 'सॉयल हेल्थ कार्ड मार्गदर्शन'],
    ownership: 'GOVT', dx: -4, dy: 12,
  },
  {
    id: 'sample_other_2', name: 'उदाहरण सरकारी बीज वितरण केंद्र', category: 'OTHER', description: 'बीज वितरण केंद्र',
    block: 'उदाहरण ब्लॉक', phone: DUMMY_PHONE, openingHours: null, isVerified: false, lastVerifiedAt: null,
    services: ['प्रमाणित बीज वितरण'],
    ownership: 'GOVT', dx: 7, dy: 9,
  },
];

export function buildMockCentres(anchor: { latitude: number; longitude: number }): ServiceCentre[] {
  return SEEDS.map(({ dx, dy, ...seed }) => {
    const pos = offset(anchor.latitude, anchor.longitude, dx, dy);
    return {
      ...seed,
      state: 'उदाहरण राज्य',
      district: 'उदाहरण ज़िला',
      address: `उदाहरण पता, ${seed.block}`,
      ...pos,
      source: 'Sample data (prototype)',
      isActive: true,
      isSample: true,
    };
  });
}

export const MOCK_HELPLINES: Helpline[] = [
  {
    id: 'helpline_kcc',
    department: 'किसान कॉल सेंटर',
    phone: '18001801551',
    purpose: 'खेती से जुड़े सवाल और मार्गदर्शन',
    hours: 'सुबह 6 – रात 10, सातों दिन',
    languages: ['22 भाषाएँ'],
    isOfficial: true,
    // TODO(before release): re-verify number + timings on the official Kisan Call Centre page.
    source: 'Kisan Call Centre (from planning doc)',
    lastVerifiedAt: null,
    isSample: false,
  },
  { id: 'helpline_pmkisan', department: 'PM-किसान सहायता', phone: null, purpose: 'PM-किसान पंजीकरण, e-KYC और भुगतान संबंधी सवाल', hours: null, languages: [], isOfficial: false, source: 'Placeholder', lastVerifiedAt: null, isSample: true },
  { id: 'helpline_insurance', department: 'फसल बीमा सहायता', phone: null, purpose: 'फसल बीमा दावा और आवेदन', hours: null, languages: [], isOfficial: false, source: 'Placeholder', lastVerifiedAt: null, isSample: true },
  { id: 'helpline_animal', department: 'पशुपालन सहायता', phone: null, purpose: 'पशु स्वास्थ्य और पशुपालन योजनाएँ', hours: null, languages: [], isOfficial: false, source: 'Placeholder', lastVerifiedAt: null, isSample: true },
  { id: 'helpline_weather', department: 'मौसम जानकारी', phone: null, purpose: 'मौसम चेतावनी और पूर्वानुमान', hours: null, languages: [], isOfficial: false, source: 'Placeholder', lastVerifiedAt: null, isSample: true },
  { id: 'helpline_state', department: 'राज्य कृषि विभाग', phone: null, purpose: 'राज्य स्तर की कृषि सेवाएँ', hours: null, languages: [], isOfficial: false, source: 'Placeholder', lastVerifiedAt: null, isSample: true },
];

/** Tiny sample location tree for the manual picker (State > District > Block > Village). */
export const GEO_TREE: GeoNode[] = [
  {
    id: 'up', name: 'उत्तर प्रदेश', nameEn: 'Uttar Pradesh',
    children: [
      {
        id: 'kanpur-nagar', name: 'कानपुर नगर', nameEn: 'Kanpur Nagar',
        children: [
          {
            id: 'kalyanpur', name: 'कल्याणपुर', nameEn: 'Kalyanpur',
            children: [
              { id: 'v1', name: 'उदाहरण गाँव A', nameEn: 'Sample village A', latitude: 26.5156, longitude: 80.2487 },
              { id: 'v2', name: 'उदाहरण गाँव B', nameEn: 'Sample village B', latitude: 26.5301, longitude: 80.2705 },
            ],
          },
          {
            id: 'chaubepur', name: 'चौबेपुर', nameEn: 'Chaubepur',
            children: [
              { id: 'v3', name: 'उदाहरण गाँव C', nameEn: 'Sample village C', latitude: 26.6021, longitude: 80.4108 },
              { id: 'v4', name: 'उदाहरण गाँव D', nameEn: 'Sample village D', latitude: 26.5890, longitude: 80.3900 },
            ],
          },
        ],
      },
      {
        id: 'kanpur-dehat', name: 'कानपुर देहात', nameEn: 'Kanpur Dehat',
        children: [
          {
            id: 'akbarpur', name: 'अकबरपुर', nameEn: 'Akbarpur',
            children: [
              { id: 'v5', name: 'उदाहरण गाँव E', nameEn: 'Sample village E', latitude: 26.4290, longitude: 79.9960 },
              { id: 'v6', name: 'उदाहरण गाँव F', nameEn: 'Sample village F', latitude: 26.4400, longitude: 80.0200 },
            ],
          },
          {
            id: 'maitha', name: 'मैथा', nameEn: 'Maitha',
            children: [
              { id: 'v7', name: 'उदाहरण गाँव G', nameEn: 'Sample village G', latitude: 26.4120, longitude: 79.9040 },
              { id: 'v8', name: 'उदाहरण गाँव H', nameEn: 'Sample village H', latitude: 26.4000, longitude: 79.9300 },
            ],
          },
        ],
      },
    ],
  },
];
