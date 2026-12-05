import type { CheckupSteps } from './types'

// DRAFT Amharic, pending native-speaker review. App menu names stay in English inside “ ”,
// because most people use these apps with an English menu.
const fbSettings = 'ፌስቡክን ይክፈቱ፣ ምናሌውን (ሦስት መስመሮች) ይንኩ፣ ከዚያ “Settings & privacy” → “Settings” ይምረጡ።'
const igSettings = 'ኢንስታግራምን ይክፈቱ፣ ወደ መገለጫዎ ይሂዱ፣ ምናሌውን (ሦስት መስመሮች) ይንኩ፣ ከዚያ “Accounts Center” ይምረጡ።'
const igActivity =
  'ኢንስታግራምን ይክፈቱ፣ ወደ መገለጫዎ ይሂዱ፣ ምናሌውን (ሦስት መስመሮች) ይንኩ፣ ከዚያ “Settings and activity” ይምረጡ።'
const tiktokSettings =
  'ቲክቶክን ይክፈቱ፣ ወደ መገለጫዎ ይሂዱ፣ ምናሌውን (ሦስት መስመሮች) ይንኩ፣ ከዚያ “Settings and privacy” ይምረጡ።'
const tgSettings = 'ቴሌግራምን ይክፈቱ፣ ምናሌውን (ሦስት መስመሮች) ይንኩ፣ ከዚያ “Settings” ይምረጡ።'
const waSettings = 'ዋትስአፕን ይክፈቱ፣ ከዚያ “Settings” (አይፎን) ወይም የሦስት ነጥብ ምናሌ → “Settings” (አንድሮይድ) ይምረጡ።'
const googleAccount = 'የጂሜይል መተግበሪያን ይክፈቱ፣ ፎቶዎን ይንኩ፣ ከዚያ “Manage your Google Account” ይምረጡ።'
const newPassword = 'የአሁኑን የይለፍ ቃልዎን ያስገቡ፣ ከዚያ ረጅም እና በሌላ ቦታ የማይጠቀሙበትን አዲስ የይለፍ ቃል ያስገቡ።'
const authApp = 'የማረጋገጫ መተግበሪያ ወይም የጽሑፍ መልዕክት ይምረጡ፣ ከዚያ በማያ ገጹ ላይ ያሉትን ደረጃዎች ይከተሉ።'
const alerts = 'ማንቂያዎችን በመተግበሪያው እና በኢሜይል ያብሩ።'
const checkContacts = 'የተዘረዘሩት ኢሜይሎች እና ስልክ ቁጥሮች ሁሉ የእርስዎ መሆናቸውን ያረጋግጡ። የማያውቋቸውን ያስወግዱ።'
const signOutUnknown = 'የማያውቁትን መሣሪያ ወይም ቦታ ሁሉ ያስወጡ (Log out)።'

export const steps: CheckupSteps = {
  'facebook.password': [
    fbSettings,
    '“Accounts Center” → “Password and security” → “Change password” ይንኩ።',
    newPassword,
  ],
  'facebook.twoFactor': [
    fbSettings,
    '“Accounts Center” → “Password and security” → “Two-factor authentication” ይንኩ።',
    authApp,
  ],
  'facebook.loginAlerts': [
    fbSettings,
    '“Accounts Center” → “Password and security” → “Login alerts” ይንኩ።',
    alerts,
  ],
  'facebook.privacy': [
    fbSettings,
    '“Privacy” → “Privacy Checkup” ይንኩ እና እያንዳንዱን ክፍል ይለፉ።',
    'ልጥፎችዎን፣ ፎቶዎችዎን እና የጓደኞችዎን ዝርዝር ማን ማየት እንደሚችል “Friends” ወይም “Only me” ያድርጉ።',
  ],
  'facebook.messaging': [
    fbSettings,
    'በ“Privacy” ውስጥ “How people find and contact you” እና “Profile and tagging” ይክፈቱ።',
    'የጓደኝነት ጥያቄ እና መልዕክት ማን ሊልክልዎ እንደሚችል፣ እንዲሁም ማን ሊያጠቅስዎ እንደሚችል ይገድቡ።',
  ],
  'facebook.phoneNumber': [
    fbSettings,
    'በ“Privacy” ውስጥ “How people find and contact you” ይክፈቱ።',
    '“Who can look you up using the phone number you provided” የሚለውን “Only me” ያድርጉ።',
  ],
  'facebook.recovery': [
    fbSettings,
    '“Accounts Center” → “Personal details” → “Contact info” ይንኩ።',
    checkContacts,
  ],
  'facebook.devices': [
    fbSettings,
    '“Accounts Center” → “Password and security” → “Where you’re logged in” ይንኩ።',
    signOutUnknown,
  ],

  'instagram.password': [
    igSettings,
    '“Password and security” → “Change password” ይንኩ።',
    newPassword,
  ],
  'instagram.twoFactor': [
    igSettings,
    '“Password and security” → “Two-factor authentication” ይንኩ።',
    authApp,
  ],
  'instagram.loginAlerts': [igSettings, '“Password and security” → “Login alerts” ይንኩ።', alerts],
  'instagram.privacy': [
    igActivity,
    '“Account privacy” ይንኩ።',
    '“Private account” ን ያብሩ፣ ይህም እርስዎ የፈቀዱላቸው ሰዎች ብቻ ልጥፎችዎን እንዲያዩ ያደርጋል።',
  ],
  'instagram.messaging': [
    igActivity,
    '“Messages and story replies” ከዚያ “Tags and mentions” ይክፈቱ።',
    'ማን ሊጽፍልዎ እና ማን ሊያጠቅስዎ እንደሚችል ይምረጡ።',
  ],
  'instagram.recovery': [igSettings, '“Personal details” → “Contact info” ይንኩ።', checkContacts],
  'instagram.devices': [
    igSettings,
    '“Password and security” → “Where you’re logged in” ይንኩ።',
    signOutUnknown,
  ],

  'tiktok.password': [tiktokSettings, '“Account” → “Password” ይንኩ።', newPassword],
  'tiktok.twoFactor': [
    tiktokSettings,
    '“Security & permissions” → “2-step verification” ይንኩ።',
    'ቢያንስ ሁለት መንገዶችን ይምረጡ፣ ለምሳሌ የጽሑፍ መልዕክት እና ኢሜይል፣ ከዚያ ደረጃዎቹን ይከተሉ።',
  ],
  'tiktok.privacy': [
    tiktokSettings,
    '“Privacy” → “Private account” ይንኩ።',
    '“Private account” ን ያብሩ፣ ከዚያ ማን ሊያገኝዎ እና ቪዲዮዎችዎን ሊያይ እንደሚችል ይፈትሹ።',
  ],
  'tiktok.messaging': [
    tiktokSettings,
    '“Privacy” ይንኩ፣ ከዚያ “Direct messages”፣ “Comments” እና “Mentions” ይክፈቱ።',
    'እያንዳንዳቸውን “Friends” ወይም “No one” ያድርጉ።',
  ],
  'tiktok.devices': [
    tiktokSettings,
    '“Security & permissions” → “Manage devices” ይንኩ።',
    'የማያውቁትን መሣሪያ ያስወግዱ።',
  ],

  'telegram.twoFactor': [
    tgSettings,
    '“Privacy and Security” → “Two-Step Verification” ይንኩ።',
    'የይለፍ ቃል እና የመልሶ ማግኛ ኢሜይል ያስቀምጡ። ያለዚህ ኢሜይል ቴሌግራም የይለፍ ቃሉን መመለስ አይችልም።',
  ],
  'telegram.privacy': [
    tgSettings,
    '“Privacy and Security” ይንኩ።',
    '“Last Seen”፣ “Profile Photo” እና “Bio” ን “My Contacts” ወይም “Nobody” ያድርጉ።',
  ],
  'telegram.phoneNumber': [
    tgSettings,
    '“Privacy and Security” → “Phone Number” ይንኩ።',
    '“Who can see my phone number” ን “Nobody”፣ “Who can find me by my number” ን “My Contacts” ያድርጉ።',
  ],
  'telegram.messaging': [
    tgSettings,
    '“Privacy and Security” → “Groups & Channels” ይንኩ።',
    '“Who can add me” ን “My Contacts” ያድርጉ።',
  ],
  'telegram.devices': [
    tgSettings,
    '“Devices” (ወይም “Privacy and Security” → “Active Sessions”) ይንኩ።',
    'የማያውቁትን ክፍለ ጊዜ (session) ሁሉ ያብቁ።',
  ],

  'whatsapp.twoFactor': [
    waSettings,
    '“Account” → “Two-step verification” → “Enable” ይንኩ።',
    'ባለ6 አሃዝ ፒን ይምረጡ እና ከረሱት ለመመለስ የሚያስችል ኢሜይል ያክሉ።',
  ],
  'whatsapp.privacy': [
    waSettings,
    '“Privacy” ይንኩ።',
    '“Last seen and online”፣ “Profile photo” እና “About” ን “My contacts” ወይም “Nobody” ያድርጉ።',
  ],
  'whatsapp.messaging': [
    waSettings,
    '“Privacy” → “Groups” ይንኩ።',
    '“Who can add me to groups” ን “My contacts” ያድርጉ።',
  ],
  'whatsapp.devices': [waSettings, '“Linked devices” ይንኩ።', signOutUnknown],

  'google.password': [googleAccount, '“Security” → “Password” ይንኩ።', newPassword],
  'google.twoFactor': [
    googleAccount,
    '“Security” → “2-Step Verification” ይንኩ።',
    'ደረጃዎቹን ይከተሉ እና የጉግል ማረጋገጫ መልዕክት ወይም የማረጋገጫ መተግበሪያ ይምረጡ።',
  ],
  'google.loginAlerts': [
    googleAccount,
    '“Security” → “Recent security activity” ይንኩ።',
    'ዝርዝሩን ይመልከቱ። እርስዎ ያልሆኑበት ነገር ካለ “Secure your account” ን ይንኩ።',
  ],
  'google.recovery': [
    googleAccount,
    '“Security” → “Recovery phone” እና “Recovery email” ይንኩ።',
    'ሁለቱም የእርስዎ መሆናቸውን ያረጋግጡ።',
  ],
  'google.devices': [
    googleAccount,
    '“Security” → “Your devices” → “Manage all devices” ይንኩ።',
    'የማያውቁትን መሣሪያ ሁሉ ያስወጡ (Sign out)።',
  ],
}
