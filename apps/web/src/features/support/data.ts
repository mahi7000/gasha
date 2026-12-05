import type { Organisation } from './schemas'

/**
 * MADE-UP directory entries for the demo (decision: demo data, not real organisations).
 * The numbers are deliberately not dialable, the addresses end in ".invalid", and every
 * entry is flagged `demo: true`, so nobody in danger is sent to a number that does not
 * work. Replace with the verified directory from the API in Phase 3.
 */
const daysAgo = (days: number) =>
  new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)

type Seed = Omit<Organisation, 'demo' | 'email' | 'website' | 'lastVerified'> & {
  verifiedDaysAgo: number
}

const seeds: Seed[] = [
  {
    id: 'demo-legal-aa',
    name: { am: 'የሙከራ የሴቶች የሕግ ድጋፍ ማዕከል', en: "Demo Women's Legal Aid Centre" },
    type: 'legal_aid',
    needs: ['legal'],
    languages: ['am', 'en'],
    city: 'addis_ababa',
    hours: { am: 'ሰኞ–አርብ፣ 2:30–11:30', en: 'Mon–Fri, 8:30–5:30' },
    phone: '+251 00 000 0001',
    cost: 'free',
    acceptsReports: true,
    verifiedDaysAgo: 20,
  },
  {
    id: 'demo-counsel-aa',
    name: { am: 'የሙከራ የምክር ክበብ', en: 'Demo Counselling Circle' },
    type: 'counselling',
    needs: ['counselling'],
    languages: ['am', 'en', 'om'],
    city: 'addis_ababa',
    hours: { am: 'ሰኞ–ቅዳሜ፣ 3:00–11:00', en: 'Mon–Sat, 9:00–5:00' },
    phone: '+251 00 000 0002',
    cost: 'sliding',
    acceptsReports: true,
    verifiedDaysAgo: 45,
  },
  {
    id: 'demo-shelter-aa',
    name: { am: 'የሙከራ አስተማማኝ ቤት', en: 'Demo Safe House' },
    type: 'shelter',
    needs: ['shelter', 'counselling'],
    languages: ['am'],
    city: 'addis_ababa',
    hours: { am: '24 ሰዓት', en: 'Open 24 hours' },
    phone: '+251 00 000 0003',
    cost: 'free',
    acceptsReports: false,
    verifiedDaysAgo: 60,
  },
  {
    id: 'demo-hotline',
    name: { am: 'የሙከራ የእርዳታ መስመር', en: 'Demo Helpline' },
    type: 'hotline',
    needs: ['hotline', 'counselling'],
    languages: ['am', 'en', 'om', 'ti'],
    city: 'addis_ababa',
    hours: { am: '24 ሰዓት', en: 'Open 24 hours' },
    phone: '+251 00 000 0004',
    cost: 'free',
    acceptsReports: false,
    verifiedDaysAgo: 10,
  },
  {
    id: 'demo-police-aa',
    name: { am: 'የሙከራ የሳይበር ወንጀል ክፍል', en: 'Demo Cyber-Crime Unit' },
    type: 'police_cyber',
    needs: ['police', 'digital'],
    languages: ['am', 'en'],
    city: 'addis_ababa',
    hours: { am: 'ሰኞ–አርብ፣ 2:30–10:30', en: 'Mon–Fri, 8:30–4:30' },
    phone: '+251 00 000 0005',
    cost: 'free',
    acceptsReports: false,
    verifiedDaysAgo: 90,
  },
  {
    id: 'demo-legal-adama',
    name: { am: 'የሙከራ የአዳማ የሕግ ክሊኒክ', en: 'Demo Legal Clinic Adama' },
    type: 'legal_aid',
    needs: ['legal'],
    languages: ['am', 'om'],
    city: 'adama',
    hours: { am: 'ሰኞ–አርብ፣ 3:00–10:00', en: 'Mon–Fri, 9:00–4:00' },
    phone: '+251 00 000 0006',
    cost: 'free',
    acceptsReports: true,
    verifiedDaysAgo: 30,
  },
  {
    id: 'demo-counsel-hawassa',
    name: { am: 'የሙከራ የሐዋሳ የምክር አገልግሎት', en: 'Demo Counselling Hawassa' },
    type: 'counselling',
    needs: ['counselling'],
    languages: ['am'],
    city: 'hawassa',
    hours: { am: 'ሰኞ–ዓርብ፣ 3:00–10:00', en: 'Mon–Fri, 9:00–4:00' },
    phone: '+251 00 000 0007',
    cost: 'free',
    acceptsReports: false,
    // Older than six months on purpose, so the "needs re-verification" warning can be seen.
    verifiedDaysAgo: 210,
  },
  {
    id: 'demo-womens-bd',
    name: { am: 'የሙከራ የባህር ዳር ሴቶች ማኅበር', en: "Demo Women's Association Bahir Dar" },
    type: 'womens_assoc',
    needs: ['counselling', 'legal'],
    languages: ['am'],
    city: 'bahir_dar',
    hours: { am: 'ሰኞ–አርብ፣ 2:30–10:30', en: 'Mon–Fri, 8:30–4:30' },
    phone: '+251 00 000 0008',
    cost: 'free',
    acceptsReports: true,
    verifiedDaysAgo: 15,
  },
  {
    id: 'demo-clinic-mekelle',
    name: { am: 'የሙከራ የመቀሌ ጤና ክሊኒክ', en: 'Demo Health Clinic Mekelle' },
    type: 'clinic',
    needs: ['medical'],
    languages: ['am', 'ti', 'en'],
    city: 'mekelle',
    hours: { am: 'ሰኞ–ቅዳሜ፣ 2:00–11:00', en: 'Mon–Sat, 8:00–5:00' },
    phone: '+251 00 000 0009',
    cost: 'sliding',
    acceptsReports: false,
    verifiedDaysAgo: 75,
  },
  {
    id: 'demo-digital-aa',
    name: { am: 'የሙከራ የዲጂታል ደህንነት ዴስክ', en: 'Demo Digital Safety Desk' },
    type: 'platform',
    needs: ['digital'],
    languages: ['am', 'en'],
    city: 'addis_ababa',
    hours: { am: 'ሰኞ–አርብ፣ 3:00–10:00', en: 'Mon–Fri, 9:00–4:00' },
    phone: '+251 00 000 0010',
    cost: 'free',
    acceptsReports: true,
    verifiedDaysAgo: 5,
  },
  {
    id: 'demo-legal-dd',
    name: { am: 'የሙከራ የድሬዳዋ የሕግ ድጋፍ', en: 'Demo Legal Support Dire Dawa' },
    type: 'legal_aid',
    needs: ['legal', 'police'],
    languages: ['am', 'en', 'om'],
    city: 'dire_dawa',
    hours: { am: 'ሰኞ–አርብ፣ 3:00–10:00', en: 'Mon–Fri, 9:00–4:00' },
    phone: '+251 00 000 0011',
    cost: 'free',
    acceptsReports: false,
    verifiedDaysAgo: 100,
  },
]

export function demoOrganisations(): Organisation[] {
  return seeds.map(({ verifiedDaysAgo, ...rest }) => ({
    ...rest,
    email: 'demo@example.invalid',
    website: 'https://example.invalid',
    lastVerified: daysAgo(verifiedDaysAgo),
    demo: true,
  }))
}
