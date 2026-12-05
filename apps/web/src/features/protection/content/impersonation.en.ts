import type { ImpersonationContent } from './types'

export const impersonation: ImpersonationContent = {
  blank: '[paste the link or name here]',
  steps: {
    facebook: [
      'Open the fake profile. Do not message or follow it.',
      'Tap the three dots (⋯) near the cover photo, then “Find support or report profile”.',
      'Choose “Pretending to be someone” → “Me”, and follow the steps.',
      'Ask trusted friends to report the same profile. Do not share the link publicly.',
    ],
    instagram: [
      'Open the fake profile. Do not message or follow it.',
      'Tap the three dots (⋯) at the top, then “Report”.',
      'Choose “Report account” → “It’s pretending to be someone else” → “Me”.',
      'Ask trusted friends to report it too. Take screenshots first.',
    ],
    tiktok: [
      'Open the fake profile. Do not message or follow it.',
      'Tap the three dots at the top right, then “Report”.',
      'Choose “Report account” → “Pretending to be someone” → “Me”.',
      'Take screenshots of the profile and its videos before they are removed.',
    ],
    telegram: [
      'Open the fake account’s profile. Do not reply to it.',
      'Tap the three dots, then “Report”.',
      'Choose “Fake account” and send the report.',
      'Tell your contacts which account is the real one, in a private message, not in a public group.',
    ],
    whatsapp: [
      'Open the chat with the number that is pretending to be you.',
      'Tap the name or number at the top, scroll down, then “Report”.',
      'Choose whether to also block the contact, then confirm.',
      'Tell your contacts which number is yours, and ask them to block and report the other one.',
    ],
    google: [
      'Open the email from the fake address. Do not click any links.',
      'Tap the three dots (⋮) at the top right of the email.',
      'Choose “Report phishing” or “Report impersonation”.',
      'Block the sender, then tell the people it was sent to.',
    ],
  },
  reportText:
    'Hello. This account is pretending to be me. It uses my name and my photos without my permission.\n\nFake account: {{account}}\n\nPlease review it and remove it. Thank you.',
}
