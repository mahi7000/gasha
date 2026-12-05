# Guide screenshots to collect

The Security Checkup and the Fake account guide show an optional screenshot beside a step.
Until a file exists, that step simply shows text. Nothing breaks if a screenshot is missing.

## How to take them

- Use a **test account**, or hide anything personal before saving: your name, photo, phone number,
  email, and any device or place names. Blur or crop them.
- Set the app to **English**. The steps name the menus in English, so the screenshots should match.
- Portrait phone screenshot. Crop out the battery and notification bar.
- Show the screen where the setting is **changed**, with the option visible.
  A circle or arrow (phone markup tools work) on the option helps a lot.
- Never show a real password, one-time code or recovery code.

## Where to put them

Save each file in `apps/web/public/guides/<platform>/` with the **exact name** below (PNG or JPG is fine,
for example `twoFactor-3.png`). Then run `pnpm guides` from the repo root. It shrinks them to WebP,
removes the original and strips location data.

The number at the end is the step it appears under. If another step is easier to show, tell us and we
will move it.

⭐ = do these first (the most important protections).

## Facebook (`public/guides/facebook/`)

| File                      | Screen to capture                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| ⭐ `twoFactor-3.webp`     | Two-factor authentication: the screen where you choose authentication app or text message |
| `password-3.webp`         | Change password (leave the fields empty)                                                  |
| `loginAlerts-3.webp`      | Login alerts with the on/off choices                                                      |
| `privacy-3.webp`          | Privacy Checkup, the "Who can see what you share" choices                                 |
| `messaging-3.webp`        | "How people find and contact you"                                                         |
| `phoneNumber-3.webp`      | "Who can look you up using the phone number you provided" (hide your number)              |
| `recovery-3.webp`         | Contact info (hide your email and phone)                                                  |
| `devices-3.webp`          | "Where you're logged in" list                                                             |
| ⭐ `impersonation-3.webp` | Report options: "Pretending to be someone" → "Me"                                         |

## Instagram (`public/guides/instagram/`)

| File                      | Screen to capture                                                    |
| ------------------------- | -------------------------------------------------------------------- |
| ⭐ `twoFactor-3.webp`     | Two-factor authentication: choose authentication app or text message |
| `password-3.webp`         | Change password (empty fields)                                       |
| `loginAlerts-3.webp`      | Login alerts                                                         |
| `privacy-3.webp`          | Account privacy with the "Private account" switch                    |
| `messaging-3.webp`        | "Messages and story replies" or "Tags and mentions"                  |
| `recovery-3.webp`         | Contact info (hide your email and phone)                             |
| `devices-3.webp`          | "Where you're logged in" list                                        |
| ⭐ `impersonation-3.webp` | Report account: "It's pretending to be someone else" → "Me"          |

## TikTok (`public/guides/tiktok/`)

| File                      | Screen to capture                                 |
| ------------------------- | ------------------------------------------------- |
| ⭐ `twoFactor-3.webp`     | 2-step verification: choosing the methods         |
| `password-3.webp`         | Password screen (empty fields)                    |
| `privacy-3.webp`          | Privacy with the "Private account" switch         |
| `messaging-3.webp`        | Direct messages, Comments or Mentions settings    |
| `devices-3.webp`          | Manage devices list                               |
| ⭐ `impersonation-3.webp` | Report account: "Pretending to be someone" → "Me" |

## Telegram (`public/guides/telegram/`)

| File                      | Screen to capture                                                               |
| ------------------------- | ------------------------------------------------------------------------------- |
| ⭐ `twoFactor-3.webp`     | Two-Step Verification: setting a password and recovery email (no real password) |
| `privacy-3.webp`          | Privacy and Security with Last Seen, Profile Photo, Bio                         |
| `phoneNumber-3.webp`      | Phone Number privacy: "Who can see my phone number"                             |
| `messaging-3.webp`        | Groups & Channels: "Who can add me"                                             |
| `devices-3.webp`          | Active sessions or Devices list                                                 |
| ⭐ `impersonation-3.webp` | Report screen with "Fake account" selected                                      |

## WhatsApp (`public/guides/whatsapp/`)

| File                      | Screen to capture                                            |
| ------------------------- | ------------------------------------------------------------ |
| ⭐ `twoFactor-3.webp`     | Two-step verification: PIN and email screen (no real PIN)    |
| `privacy-3.webp`          | Privacy settings: Last seen and online, Profile photo, About |
| `messaging-3.webp`        | Privacy → Groups: "Who can add me to groups"                 |
| `devices-2.webp`          | Linked devices list                                          |
| ⭐ `impersonation-2.webp` | A contact's info screen showing the "Report" option          |

## Google / Gmail (`public/guides/google/`)

| File                      | Screen to capture                                             |
| ------------------------- | ------------------------------------------------------------- |
| ⭐ `twoFactor-3.webp`     | 2-Step Verification: the options screen                       |
| `password-3.webp`         | Password change (empty fields)                                |
| `loginAlerts-3.webp`      | "Recent security activity" list                               |
| `recovery-3.webp`         | Recovery phone and recovery email (hide the details)          |
| `devices-3.webp`          | "Your devices" list                                           |
| ⭐ `impersonation-3.webp` | Gmail's menu with "Report phishing" or "Report impersonation" |

**Total:** 41 screenshots, 12 of them marked ⭐.
