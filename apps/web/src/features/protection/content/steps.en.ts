import type { CheckupSteps } from './types'

const fbSettings =
  'Open Facebook, tap the menu (three lines), then choose “Settings & privacy” → “Settings”.'
const igSettings =
  'Open Instagram, go to your profile, tap the menu (three lines), then “Accounts Center”.'
const igActivity =
  'Open Instagram, go to your profile, tap the menu (three lines), then “Settings and activity”.'
const tiktokSettings =
  'Open TikTok, go to your profile, tap the menu (three lines), then “Settings and privacy”.'
const tgSettings = 'Open Telegram, tap the menu (three lines), then “Settings”.'
const waSettings =
  'Open WhatsApp, then “Settings” (iPhone) or the three-dot menu → “Settings” (Android).'
const googleAccount = 'Open the Gmail app, tap your photo, then “Manage your Google Account”.'
const newPassword =
  'Enter your current password, then a new one that is long and not used anywhere else.'
const authApp = 'Choose an authentication app or text messages, and follow the steps on screen.'
const alerts = 'Turn alerts on, in the app and by email.'
const checkContacts =
  'Check that every email and phone number listed is yours. Remove any you do not recognise.'
const signOutUnknown = 'Log out of any device or place you do not recognise.'

export const steps: CheckupSteps = {
  'facebook.password': [
    fbSettings,
    'Tap “Accounts Center” → “Password and security” → “Change password”.',
    newPassword,
  ],
  'facebook.twoFactor': [
    fbSettings,
    'Tap “Accounts Center” → “Password and security” → “Two-factor authentication”.',
    authApp,
  ],
  'facebook.loginAlerts': [
    fbSettings,
    'Tap “Accounts Center” → “Password and security” → “Login alerts”.',
    alerts,
  ],
  'facebook.privacy': [
    fbSettings,
    'Tap “Privacy” → “Privacy Checkup” and go through each part.',
    'Set who can see your posts, photos and friends list to “Friends” or “Only me”.',
  ],
  'facebook.messaging': [
    fbSettings,
    'Under “Privacy”, open “How people find and contact you”, and “Profile and tagging”.',
    'Limit who can send you friend requests and messages, and who can tag you.',
  ],
  'facebook.phoneNumber': [
    fbSettings,
    'Under “Privacy”, open “How people find and contact you”.',
    'Set “Who can look you up using the phone number you provided” to “Only me”.',
  ],
  'facebook.recovery': [
    fbSettings,
    'Tap “Accounts Center” → “Personal details” → “Contact info”.',
    checkContacts,
  ],
  'facebook.devices': [
    fbSettings,
    'Tap “Accounts Center” → “Password and security” → “Where you’re logged in”.',
    signOutUnknown,
  ],

  'instagram.password': [
    igSettings,
    'Tap “Password and security” → “Change password”.',
    newPassword,
  ],
  'instagram.twoFactor': [
    igSettings,
    'Tap “Password and security” → “Two-factor authentication”.',
    authApp,
  ],
  'instagram.loginAlerts': [igSettings, 'Tap “Password and security” → “Login alerts”.', alerts],
  'instagram.privacy': [
    igActivity,
    'Tap “Account privacy”.',
    'Turn on “Private account”, so only people you approve can see your posts.',
  ],
  'instagram.messaging': [
    igActivity,
    'Open “Messages and story replies”, then “Tags and mentions”.',
    'Choose who can message you, and who can tag or mention you.',
  ],
  'instagram.recovery': [igSettings, 'Tap “Personal details” → “Contact info”.', checkContacts],
  'instagram.devices': [
    igSettings,
    'Tap “Password and security” → “Where you’re logged in”.',
    signOutUnknown,
  ],

  'tiktok.password': [tiktokSettings, 'Tap “Account” → “Password”.', newPassword],
  'tiktok.twoFactor': [
    tiktokSettings,
    'Tap “Security & permissions” → “2-step verification”.',
    'Choose at least two methods, for example text message and email, and follow the steps.',
  ],
  'tiktok.privacy': [
    tiktokSettings,
    'Tap “Privacy” → “Private account”.',
    'Turn on “Private account”, then review who can find you and see your videos.',
  ],
  'tiktok.messaging': [
    tiktokSettings,
    'Tap “Privacy”, then open “Direct messages”, “Comments” and “Mentions”.',
    'Set each one to “Friends” or “No one”.',
  ],
  'tiktok.devices': [
    tiktokSettings,
    'Tap “Security & permissions” → “Manage devices”.',
    'Remove any device you do not recognise.',
  ],

  'telegram.twoFactor': [
    tgSettings,
    'Tap “Privacy and Security” → “Two-Step Verification”.',
    'Set a password and a recovery email. Telegram cannot recover the password without that email.',
  ],
  'telegram.privacy': [
    tgSettings,
    'Tap “Privacy and Security”.',
    'Set “Last Seen”, “Profile Photo” and “Bio” to “My Contacts” or “Nobody”.',
  ],
  'telegram.phoneNumber': [
    tgSettings,
    'Tap “Privacy and Security” → “Phone Number”.',
    'Set “Who can see my phone number” to “Nobody”, and “Who can find me by my number” to “My Contacts”.',
  ],
  'telegram.messaging': [
    tgSettings,
    'Tap “Privacy and Security” → “Groups & Channels”.',
    'Set “Who can add me” to “My Contacts”.',
  ],
  'telegram.devices': [
    tgSettings,
    'Tap “Devices” (or “Privacy and Security” → “Active Sessions”).',
    'End any session you do not recognise.',
  ],

  'whatsapp.twoFactor': [
    waSettings,
    'Tap “Account” → “Two-step verification” → “Enable”.',
    'Choose a 6-digit PIN and add an email address, so you can reset it if you forget.',
  ],
  'whatsapp.privacy': [
    waSettings,
    'Tap “Privacy”.',
    'Set “Last seen and online”, “Profile photo” and “About” to “My contacts” or “Nobody”.',
  ],
  'whatsapp.messaging': [
    waSettings,
    'Tap “Privacy” → “Groups”.',
    'Set “Who can add me to groups” to “My contacts”.',
  ],
  'whatsapp.devices': [waSettings, 'Tap “Linked devices”.', signOutUnknown],

  'google.password': [googleAccount, 'Tap “Security” → “Password”.', newPassword],
  'google.twoFactor': [
    googleAccount,
    'Tap “Security” → “2-Step Verification”.',
    'Follow the steps and choose Google prompts or an authentication app.',
  ],
  'google.loginAlerts': [
    googleAccount,
    'Tap “Security” → “Recent security activity”.',
    'Look through the list. If something is not you, tap “Secure your account”.',
  ],
  'google.recovery': [
    googleAccount,
    'Tap “Security” → “Recovery phone” and “Recovery email”.',
    'Check that both belong to you.',
  ],
  'google.devices': [
    googleAccount,
    'Tap “Security” → “Your devices” → “Manage all devices”.',
    'Sign out of any device you do not recognise.',
  ],
}
