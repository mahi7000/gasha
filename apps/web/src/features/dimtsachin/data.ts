import type { Bilingual } from './schemas'
import type { CampaignStatus, CampaignType, Category } from './constants'

/**
 * MADE-UP campaigns and petitions for the demo. No real person or case is described, and
 * every entry is flagged `demo: true`. They are replaced by real, moderated data in Part B.
 */
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
const daysFromNow = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString()

interface SeedCampaign {
  id: string
  category: Category
  type: CampaignType
  title: Bilingual
  body: Bilingual
  baseCount: number
  status: CampaignStatus
  publishedDaysAgo: number
  target: string | null
  updates: Array<{ role: 'institution' | 'moderator' | 'system'; body: string; daysAgo: number }>
}

export const SEED_CAMPAIGNS: SeedCampaign[] = [
  {
    id: 'demo-c1',
    category: 'harassment',
    type: 'pattern',
    title: {
      en: 'Stop the insults in student group chats',
      am: 'በተማሪዎች የቡድን ውይይት ውስጥ ያለውን ስድብ እናቁም',
    },
    body: {
      en: 'Many women students are insulted and shamed in large group chats. We ask that group admins act on reports quickly and that campuses publish clear rules.',
      am: 'ብዙ ሴት ተማሪዎች በትላልቅ የቡድን ውይይቶች ውስጥ ይሰደባሉ እና ይዋረዳሉ። የቡድን አስተዳዳሪዎች ሪፖርቶች ላይ ፈጥነው እርምጃ እንዲወስዱ እና ካምፓሶች ግልጽ ደንቦች እንዲያወጡ እንጠይቃለን።',
    },
    baseCount: 142,
    status: 'active',
    publishedDaysAgo: 6,
    target: null,
    updates: [],
  },
  {
    id: 'demo-c2',
    category: 'impersonation',
    type: 'individual',
    title: {
      en: 'Someone is using my photos on fake accounts',
      am: 'አንድ ሰው ፎቶዎቼን በሐሰተኛ አካውንቶች እየተጠቀመ ነው',
    },
    body: {
      en: 'Fake profiles with my photos are asking my contacts for money. I have reported them many times. I ask the platform to remove them and to stop them coming back.',
      am: 'ፎቶዎቼን የያዙ ሐሰተኛ መገለጫዎች ከእውቂያዎቼ ገንዘብ እየጠየቁ ነው። ብዙ ጊዜ ሪፖርት አድርጌያለሁ። መተግበሪያው እንዲያስወግዳቸው እና እንዳይመለሱ እንዲያደርግ እጠይቃለሁ።',
    },
    baseCount: 87,
    status: 'active',
    publishedDaysAgo: 3,
    target: 'The social media platform',
    updates: [],
  },
  {
    id: 'demo-c3',
    category: 'blackmail',
    type: 'individual',
    title: {
      en: 'I was threatened with private photos. I will not stay silent',
      am: 'በግል ፎቶዎቼ ተሰጋሁ። ዝም አልልም',
    },
    body: {
      en: 'A person I trusted demanded money and threatened to share private pictures. I did not pay. I saved the evidence and reported it. No woman should face this alone.',
      am: 'ያመንኩት ሰው ገንዘብ ጠይቆ የግል ፎቶዎችን እንደሚያጋራ አስፈራራኝ። አልከፈልኩም። ማስረጃውን አስቀምጬ ሪፖርት አድርጌያለሁ። ማንም ሴት ይህን ብቻዋን መጋፈጥ የለባትም።',
    },
    baseCount: 530,
    status: 'active',
    publishedDaysAgo: 12,
    target: null,
    updates: [],
  },
  {
    id: 'demo-c4',
    category: 'platform',
    type: 'platform',
    title: { en: 'Faster answers to fake-account reports', am: 'ለሐሰተኛ አካውንት ሪፖርቶች ፈጣን መልስ' },
    body: {
      en: 'Reports about fake accounts can wait weeks without an answer. We ask platforms to reply within seven days and to tell the person what was decided.',
      am: 'ስለ ሐሰተኛ አካውንቶች የሚቀርቡ ሪፖርቶች ያለ መልስ ሳምንታት ሊቆዩ ይችላሉ። መተግበሪያዎች በሰባት ቀን ውስጥ እንዲመልሱ እና ውሳኔውን ለሰውየው እንዲነግሩ እንጠይቃለን።',
    },
    baseCount: 1040,
    status: 'escalated',
    publishedDaysAgo: 30,
    target: 'Social media platforms',
    updates: [
      { role: 'moderator', body: 'This campaign was approved and is now public.', daysAgo: 30 },
      { role: 'system', body: 'The campaign was passed to the institution.', daysAgo: 9 },
    ],
  },
  {
    id: 'demo-c5',
    category: 'other',
    type: 'pattern',
    title: { en: 'Safer job adverts online', am: 'የበለጠ ደህንነቱ የተጠበቀ የመስመር ላይ የሥራ ማስታወቂያ' },
    body: {
      en: 'Fake job adverts take money and personal details from young women. We ask for a way to report them and for clear warnings on adverts that ask for a fee.',
      am: 'ሐሰተኛ የሥራ ማስታወቂያዎች ከወጣት ሴቶች ገንዘብና የግል መረጃ ይወስዳሉ። እነሱን ለማሳወቅ የሚያስችል መንገድ እና ክፍያ በሚጠይቁ ማስታወቂያዎች ላይ ግልጽ ማስጠንቀቂያ እንጠይቃለን።',
    },
    baseCount: 4800,
    status: 'responded',
    publishedDaysAgo: 55,
    target: 'Labour and jobs authorities',
    updates: [
      { role: 'moderator', body: 'This campaign was approved and is now public.', daysAgo: 55 },
      {
        role: 'institution',
        body: 'Demo response: we have started a review of how job adverts are checked and will publish guidance.',
        daysAgo: 12,
      },
    ],
  },
  {
    id: 'demo-c6',
    category: 'harassment',
    type: 'individual',
    title: { en: 'Unwanted messages that never stop', am: 'የማያቋርጡ ያልተፈለጉ መልዕክቶች' },
    body: {
      en: 'I asked a person to stop messaging me. The messages came from new accounts every time I blocked one. I ask for stronger tools to stop repeat contact.',
      am: 'አንድ ሰው መልዕክት መላክ እንዲያቆም ጠየቅሁ። አንዱን ባገድኩ ቁጥር መልዕክቶቹ ከአዳዲስ አካውንቶች ይመጡ ነበር። ተደጋጋሚ ግንኙነትን ለማስቆም ጠንካራ መሣሪያዎችን እጠይቃለሁ።',
    },
    baseCount: 23,
    status: 'active',
    publishedDaysAgo: 1,
    target: null,
    updates: [],
  },
  {
    id: 'demo-c7',
    category: 'platform',
    type: 'platform',
    title: { en: 'A clear button to report hate speech', am: 'የጥላቻ ንግግርን ለማሳወቅ ግልጽ አዝራር' },
    body: {
      en: 'Reporting hate speech takes many steps in some apps. We ask for one clear button, in Amharic as well as English.',
      am: 'በአንዳንድ መተግበሪያዎች የጥላቻ ንግግርን ማሳወቅ ብዙ ደረጃዎች ይወስዳል። በእንግሊዝኛ ብቻ ሳይሆን በአማርኛም አንድ ግልጽ አዝራር እንጠይቃለን።',
    },
    baseCount: 9650,
    status: 'active',
    publishedDaysAgo: 80,
    target: 'Social media platforms',
    updates: [],
  },
  {
    id: 'demo-c8',
    category: 'impersonation',
    type: 'pattern',
    title: { en: 'Fake payment pages using a bank’s name', am: 'የባንክን ስም የሚጠቀሙ ሐሰተኛ የክፍያ ገጾች' },
    body: {
      en: 'Fake pages that look like a bank are used to steal codes and money from women. We ask for faster removal of such pages and clear public warnings.',
      am: 'ባንክ የሚመስሉ ሐሰተኛ ገጾች ከሴቶች ኮድና ገንዘብ ለመስረቅ ያገለግላሉ። እንዲህ ያሉ ገጾች በፍጥነት እንዲወገዱ እና ግልጽ የሕዝብ ማስጠንቀቂያ እንዲሰጥ እንጠይቃለን።',
    },
    baseCount: 260,
    status: 'active',
    publishedDaysAgo: 18,
    target: null,
    updates: [],
  },
]

export const seedPublishedAt = (campaign: SeedCampaign) => daysAgo(campaign.publishedDaysAgo)
export const seedUpdateTime = (days: number) => daysAgo(days)

interface SeedPetition {
  id: string
  title: Bilingual
  body: Bilingual
  goal: number
  baseCount: number
  deadlineInDays: number
  target: string
  response: { body: string; daysAgo: number } | null
}

export const SEED_PETITIONS: SeedPetition[] = [
  {
    id: 'demo-p1',
    title: {
      en: 'Faster platform response to impersonation reports',
      am: 'ለሰውን መምሰል ሪፖርቶች ፈጣን የመተግበሪያ ምላሽ',
    },
    body: {
      en: 'We ask platforms to answer impersonation reports within seven days and to explain their decision in the person’s own language.',
      am: 'መተግበሪያዎች ለሰውን መምሰል ሪፖርቶች በሰባት ቀን ውስጥ እንዲመልሱ እና ውሳኔያቸውን በሰውየው በራሱ ቋንቋ እንዲያስረዱ እንጠይቃለን።',
    },
    goal: 5000,
    baseCount: 3120,
    deadlineInDays: 25,
    target: 'Social media platforms',
    response: null,
  },
  {
    id: 'demo-p2',
    title: { en: 'Free legal aid for online abuse cases', am: 'ለመስመር ላይ ጥቃት ጉዳዮች ነጻ የሕግ ድጋፍ' },
    body: {
      en: 'We ask for free, accessible legal aid for women facing threats, blackmail and image abuse online, in every region.',
      am: 'በመስመር ላይ ማስፈራራት፣ ብላክሜይል እና የምስል ጥቃት ለሚደርስባቸው ሴቶች በሁሉም ክልሎች ነጻና ተደራሽ የሕግ ድጋፍ እንጠይቃለን።',
    },
    goal: 2000,
    baseCount: 1450,
    deadlineInDays: 10,
    target: 'Justice authorities',
    response: null,
  },
  {
    id: 'demo-p3',
    title: { en: 'Online safety lessons in schools', am: 'በትምህርት ቤቶች የመስመር ላይ ደህንነት ትምህርት' },
    body: {
      en: 'We ask that every school teaches online safety, including how to keep evidence and where to get help.',
      am: 'እያንዳንዱ ትምህርት ቤት ማስረጃ እንዴት እንደሚያዝ እና እርዳታ የት እንደሚገኝ ጨምሮ የመስመር ላይ ደህንነትን እንዲያስተምር እንጠይቃለን።',
    },
    goal: 10000,
    baseCount: 6800,
    deadlineInDays: 60,
    target: 'Education authorities',
    response: {
      body: 'Demo response: the education bureau has agreed to review a short online-safety unit for the next school year.',
      daysAgo: 4,
    },
  },
]

export const seedDeadline = (days: number) => daysFromNow(days)
