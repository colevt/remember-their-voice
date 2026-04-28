# Remember Their Voice Mobile App Design Brief

Use this file to design a polished mobile app for Remember Their Voice. The app preserves voicemails as private, searchable chronologies organized by each person who leaves a voicemail.

## Product Feel

Remember Their Voice should feel warm, trustworthy, private, and emotionally careful. This is not a loud social app. It is a quiet place to keep voices that matter.

Design keywords:

- Tender
- Secure
- Archival
- Personal
- Calm
- Clear
- Modern

Avoid:

- A generic SaaS dashboard feel.
- Overly playful memorial styling.
- Heavy gradients everywhere.
- Cluttered cards inside cards.
- Marketing-style hero screens after onboarding.

## Brand Assets

Logo:

- Use `src/assets/logo.png`.
- Logo mark is a speech bubble with a heart and waveform.
- It should appear on login, onboarding, and account/settings screens.
- In the main app, use it small and functional, not oversized.

Suggested colors from current app:

- Deep teal: `#24585b`
- Coral: `#d85f49`
- Warm background: `#f5f3ee`
- White surface: `#ffffff`
- Soft border: `#e1dcd3`
- Text: `#202120`
- Muted text: `#6e6a63`
- Purple accent from logo may be used sparingly.

## Navigation Model

Mobile app should use bottom navigation with four primary tabs:

1. Voices
2. Inbox
3. Import
4. Settings

Recommended tab icons:

- Voices: contacts/person icon
- Inbox: voicemail/inbox icon
- Import: upload icon
- Settings: gear icon

Primary experience should start on `Voices`, not a marketing page.

## Screen 1: Phone Login

Purpose:

Verify the user owns their phone number before connecting voicemail.

Content:

- Logo
- App name: Remember Their Voice
- Headline: `Keep the voices you love, safely organized.`
- Short copy: `Sign in with your phone number to connect voicemail capture and import old messages.`
- Phone number input
- Primary button: `Send code`
- Privacy reassurance: `Your voicemails stay private and encrypted.`

States:

- Empty phone input
- Invalid phone number
- Sending code loading state
- Code sent success
- SMS failed

Design notes:

- Full-screen mobile layout.
- Calm, spacious, high trust.
- Phone input should be large and easy to tap.

## Screen 2: Verification Code

Purpose:

Confirm the one-time code.

Content:

- Header: `Enter your code`
- Copy: `We sent a 6-digit code to [phone number].`
- Code input
- Primary button: `Verify and continue`
- Secondary action: `Send a new code`
- Small text: `Codes expire after 10 minutes.`

States:

- Empty code
- Wrong code
- Expired code
- Too many attempts
- Verifying loading state
- Success transition into setup

## Screen 3: Setup Overview

Purpose:

Explain the two voicemail connection paths clearly.

Content:

- Header: `Set up your voicemail archive`
- Two setup options:
  - `Import old voicemails`
  - `Connect future voicemails`
- Explanation:
  - Old voicemails require upload/export/import.
  - Future voicemails use carrier call forwarding.

Primary actions:

- `Import old voicemails`
- `Connect future voicemails`

Important copy:

Do not promise automatic access to all historical carrier voicemails. Use:

`Import old voicemails from audio files, Google Voice exports, or email attachments.`

Use:

`Connect future voicemails with carrier call forwarding.`

## Screen 4: Carrier Connection

Purpose:

Help the user connect future voicemails through conditional call forwarding.

Content:

- Header: `Connect future voicemails`
- Copy: `Missed calls can forward to your private capture number so new voicemails are saved automatically.`
- Carrier picker:
  - AT&T
  - Verizon
  - T-Mobile
  - Google Voice
  - Other
- Capture number display
- Carrier-specific dialing command
- Step-by-step setup checklist

Steps:

1. Open the Phone keypad.
2. Dial the forwarding command shown.
3. Press call.
4. Wait for carrier confirmation.
5. Return to the app and test forwarding.

Primary actions:

- `Prepare connection`
- `Test missed call`
- `I completed setup`

Secondary:

- `How to disable forwarding`

States:

- No carrier selected
- Capture number provisioning
- Instructions ready
- Test call pending
- Forwarding confirmed
- Forwarding failed

Important:

- This screen should feel instructional, not scary.
- Show that this captures future voicemails, not old voicemails.

## Screen 5: Voices

Purpose:

Show every person who has a voicemail chronology.

Content:

- Header: `Voices`
- Search input: `Search voices`
- List of people
- Each person row/card:
  - Avatar or initials
  - Name
  - Phone number or relationship
  - Number of saved voicemails
  - New/unread indicator if applicable
  - Status badge: `Saved`, `Needs review`, `Locked`, `Spam filtered`

Free plan behavior:

- Free users can save a limited number of people.
- Locked contacts should still be visible but clearly gated.

Primary action:

- Tap a person to open their individual chronology.

Empty state:

- `No voices yet`
- Copy: `Import an old voicemail or connect future voicemail capture to start your archive.`

## Screen 6: Individual Chronology

Purpose:

This is the most important screen. Each person gets their own voicemail chronology.

Content:

- Person header:
  - Name
  - Phone number
  - Relationship/contact label
  - Count of saved voicemails
  - Favorite or pin option
- Search within this person
- Filter chips:
  - Important
  - New
  - Needs review
  - Spam
- Timeline of voicemail entries

Each voicemail entry:

- Date
- Title
- Source badge:
  - Backfilled
  - Manual import
  - Auto-saved
  - Spam filtered
- Play/pause button
- Waveform
- Duration
- Transcript preview
- Favorite action
- More menu

More menu actions:

- Rename voicemail
- Add note
- Mark favorite
- Move to another person
- Mark as spam
- Delete
- Export audio

States:

- Playing audio
- Loading transcript
- No transcript yet
- Spam item
- Unknown caller review
- Locked because of free plan

Design notes:

- Timeline should feel personal and archival.
- Avoid making it look like a generic email inbox.
- Date grouping would be helpful.

## Screen 7: Inbox

Purpose:

Show recent voicemail activity across all people.

Content:

- Header: `Inbox`
- Filters:
  - All
  - New
  - Unknown
  - Spam
- Recent voicemail entries across all chronologies.

Behavior:

- Tapping an entry opens that person's chronology at that voicemail.
- Unknown callers can be named or added to an existing person.
- Spam can be restored.

Use this for triage, not long-term browsing.

## Screen 8: Unknown Caller Review

Purpose:

Let users decide what to do with voicemails from unknown numbers.

Content:

- Header: `Unknown voicemail`
- Caller number
- Date
- Audio player
- Transcript
- Spam score or confidence indicator

Actions:

- `Add as new person`
- `Merge with existing voice`
- `Mark as spam`
- `Ignore`

States:

- Likely personal
- Likely spam
- No transcript available

## Screen 9: Spam Review

Purpose:

Keep spam out of the emotional archive while allowing false positives to be recovered.

Content:

- Header: `Filtered voicemails`
- Explanation: `Likely spam stays out of your chronologies unless you restore it.`
- List of spam voicemails.

Actions:

- `Not spam`
- `Delete`
- `Block number`

Design notes:

- This screen should feel utilitarian and separate from the warm archive experience.

## Screen 10: Import Old Voicemail

Purpose:

Allow users to add historical voicemail audio.

Content:

- Header: `Import old voicemail`
- Upload/select audio file
- Caller name
- Caller phone
- Voicemail date
- Optional note
- Primary button: `Add to chronology`

Supported file hints:

- `.m4a`
- `.mp3`
- `.wav`
- `.aac`
- `.amr`

Post-import flow:

1. Audio uploads.
2. User confirms caller.
3. App starts transcription.
4. Entry appears in that person's chronology.

States:

- File selected
- Uploading
- Upload failed
- Transcribing
- Imported successfully

## Screen 11: Plans

Purpose:

Explain free versus paid behavior.

Free:

- Save a limited number of people.
- Import old voicemail for selected people.
- Spam review and unknown review still available.

Complete:

- Save chronologies for all contacts.
- Auto-save all approved/known voices.
- More archive/export options.

Design notes:

- Pricing screen should be calm and honest.
- Avoid manipulative grief-based language.

## Screen 12: Notifications

Purpose:

Control new voicemail alerts.

Settings:

- New saved voicemail alerts
- Unknown voicemail review alerts
- Spam alerts off by default
- Lock screen preview toggle

Default:

- Notify for important saved voicemails.
- Do not show transcript text on lock screen by default.

## Screen 13: Settings

Sections:

- Account
- Connected number
- Carrier forwarding
- Contact sync
- Notifications
- Privacy and security
- Export archive
- Delete account

Carrier forwarding settings:

- Capture number
- Provider
- Forwarding status
- Disable forwarding instructions
- Test forwarding again

Privacy settings:

- Export all data
- Delete voicemail
- Delete account
- Manage transcripts

## Screen 14: Contact Sync

Purpose:

Enable naming voices from contacts.

Content:

- Header: `Sync contacts`
- Copy: `Contacts help match phone numbers to names. You control labels and can rename voices anytime.`
- Primary action: `Sync contacts`
- Secondary: `Skip for now`

States:

- Permission not requested
- Permission granted
- Permission denied
- Sync complete

Important:

- Do not imply contacts are public.
- Make privacy controls clear.

## Screen 15: Archive Export

Purpose:

Let users preserve or download a chronology.

Options:

- Export one person's chronology
- Export all saved voices
- Include audio
- Include transcripts
- Include notes

Formats:

- ZIP archive
- PDF chronology
- CSV metadata

## Core Interaction Rules

- A voicemail always belongs to one person chronology, unknown review, or spam review.
- Unknown voicemail can become a new person or merge into an existing person.
- Spam does not appear in the main person chronology unless restored.
- Free plan locks full-contact chronology but should not hide safety/review controls.
- Future voicemail capture is carrier forwarding.
- Old voicemail import is manual/provider import unless direct carrier partnership exists.

## Suggested Mobile Information Architecture

```txt
Login
Verify
Setup Overview
  -> Import Old Voicemail
  -> Carrier Connection
Main App
  -> Voices
      -> Individual Chronology
  -> Inbox
      -> Unknown Review
      -> Spam Review
  -> Import
  -> Settings
      -> Carrier Forwarding
      -> Contact Sync
      -> Notifications
      -> Plans
      -> Export Archive
```

## Design Output Requested

Please produce high-fidelity mobile app designs for:

1. Phone Login
2. Verification Code
3. Setup Overview
4. Carrier Connection
5. Voices List
6. Individual Chronology
7. Inbox
8. Unknown Caller Review
9. Spam Review
10. Import Old Voicemail
11. Plans
12. Settings

Target platform:

- iOS-first mobile app
- 390px wide baseline
- Should also adapt to Android

Deliverable:

- Screen-by-screen mobile UI design
- Component system
- Color/type guidance
- Key interaction states
- Any icons or visual treatments that should be implemented in React later
