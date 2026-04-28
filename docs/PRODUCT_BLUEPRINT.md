# Remember Their Voice Product Blueprint

Remember Their Voice helps people preserve meaningful voicemails by turning them into a private chronology organized by caller. The emotional promise is simple: keep the voices you love safe, searchable, and easy to revisit.

## Core Experience

- Phone number sign-in with a one-time code.
- Phone number connection that enables voicemail capture for that account.
- Backfill of past voicemails where the carrier, forwarding provider, or user import path supports it.
- Automatic saving of every new voicemail after the number is connected.
- Personal inbox of saved voicemails.
- Chronologies grouped by caller or contact.
- Contact sync so unknown numbers can become named voices.
- Spam filtering so low-value robocalls are hidden from the main chronology.
- Unknown caller review so the user can add an unknown voice later.
- App notifications when new meaningful voicemails are saved.
- Audio playback, transcripts, dates, notes, tags, and favorites.
- A dedicated profile for each person who leaves a voicemail.
- Export and memorial archive options for long-term safekeeping.

## First Build Scope

- A polished web app with backend-backed phone verification.
- Local development verification code generation.
- Optional Twilio SMS adapter for production verification.
- Backend voicemail backfill endpoint that returns every available voicemail for a verified phone session.
- Sample voicemail data grouped into people and a chronological timeline until a real voicemail provider is connected.
- Contact sync simulation and contact naming.
- Search, filtering, favorites, playback UI, and preservation status.
- Free plan that saves a limited number of people.
- Complete plan that saves chronologies for all contacts and approved unknown callers.
- Spam and unknown caller review views.
- New voicemail notification state.
- Clear system architecture notes for the production version.

## Production Architecture

### Client Apps

- Web app for setup, browsing, exporting, and account management.
- iOS and Android apps for contact permission, notifications, and mobile playback.
- Accessibility-first audio controls with transcripts and large tap targets.

### Identity

- Passwordless phone authentication using SMS or voice one-time codes.
- Fraud protection, rate limiting, device trust, and account recovery.
- Optional trusted legacy contact for archive access.

Current implementation:

- `POST /api/auth/start` normalizes the phone number, generates a six-digit code, stores it with an expiration, and sends it through the configured transport.
- In local development, the code is returned to the UI and printed to the API server log.
- In production, setting `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` switches verification delivery to Twilio SMS.
- `POST /api/auth/verify` checks the code, enforces expiration and attempt limits, then issues a session token.
- `GET /api/voicemails/backfill` requires the verified session token before returning voicemail history.

### Voicemail Ingestion

There are three realistic paths:

- Carrier integration where available.
- User-enabled call forwarding to a managed voicemail number.
- Manual upload or import of audio files and exported voicemails.

The first production version should support manual upload plus forwarding because carrier access is slow to negotiate.

The production ingestion pipeline should treat past voicemail recovery and future voicemail capture as separate jobs:

- Backfill job: runs once after account connection, imports all available historical voicemails, deduplicates by caller/date/duration/audio hash, transcribes the audio, and places each message into saved, unknown review, or spam review.
- Live capture job: runs whenever a new voicemail arrives, saves the audio, transcribes it, screens for spam, attaches it to the right caller chronology, and sends a push notification if the message is important.
- Manual import job: supports exported voicemail files from iPhone, Android, Google Voice, carriers, or email attachments.

Important limitation: most mobile operating systems and carriers do not provide a universal API that can silently read every past voicemail from a user's phone. Production will need one or more supported connection methods, such as call forwarding, carrier partnerships, Google Voice/Twilio-style voicemail numbers, or user-authorized uploads.

Current implementation:

- The app has a working backfill API contract and verified-session gate.
- Development mode returns a complete seeded voicemail history so the UI can be tested end-to-end.
- A production provider should implement the same response shape after retrieving voicemail records from call forwarding, carrier import, Google Voice export, or manual audio upload.
- New voicemail ingestion can be attached to `POST /api/voicemails/events`, which classifies the message, assigns spam status, and returns a chronology-ready voicemail record.

### Contacts

- User grants contact access on mobile.
- Contacts are hashed and matched locally where possible.
- Names are user-owned labels, not public identity records.
- Users can merge duplicate callers and rename voices.

### Plans And Limits

- Free: user can choose a limited number of people whose voicemail chronologies are preserved.
- Complete: all contact-matched callers are preserved automatically, with unknown callers placed into review.
- Unknown callers never become part of a named chronology until the user approves, labels, or merges them.
- Spam messages should not count against free limits unless the user marks them as important.

### Spam Filtering

- Filter by caller reputation, transcript patterns, very short duration, repeated numbers, blocked lists, and user feedback.
- Keep spam out of the main chronology.
- Provide a spam review area so false positives can be restored.
- Maintain an audit trail when a message is filtered, restored, deleted, or added to a chronology.

### Notifications

- Send push notifications for new saved voicemails.
- Avoid notifying for likely spam.
- For unknown callers, use a softer review notification such as "A new unknown voicemail is ready to review."
- Notification payloads should not expose sensitive transcript content on locked screens unless the user opts in.

### Storage

- Encrypted audio object storage.
- Relational database for users, phone numbers, callers, voicemail metadata, transcripts, notes, and consent records.
- Separate key management and audit logs.
- Backup policy designed for long-term preservation.

### AI Features

- Speech-to-text transcription.
- Optional summary and sentiment labels.
- Voice timeline highlights such as birthdays, holidays, and repeated themes.
- Strict privacy controls: no public sharing or model training without explicit consent.

### Compliance And Safety

- Consent-first onboarding explaining voicemail capture and storage.
- Data deletion, export, and retention controls.
- Encryption at rest and in transit.
- SOC 2-ready audit trails.
- TCPA, state call-recording rules, biometric/privacy review, and GDPR/CCPA support if serving those regions.

## Data Model

- User: id, phone number, verification status, settings.
- Caller: id, owner user id, phone number, display name, contact link, relationship, avatar color.
- Voicemail: id, caller id, audio URL, duration, received date, transcript, tags, favorite flag, preservation state, spam score, import source, notification status.
- Contact: id, owner user id, name, phone numbers, source, permission state.
- Archive: id, user id, export format, created date, destination, status.
- Plan: id, user id, tier, free saved caller limit, billing status.
- IngestionJob: id, user id, source, status, started date, completed date, imported count, filtered count.

## Build Roadmap

1. Prototype the user experience and validate the emotional workflow.
2. Add real phone authentication.
3. Add secure audio upload and storage.
4. Add contact sync in mobile app.
5. Add manual import for existing voicemail files.
6. Add voicemail forwarding ingestion for future capture.
7. Add transcription, search, spam filtering, and notifications.
8. Add Complete billing plan and free plan limits.
9. Add memorial archive and family sharing controls.

## Open Product Questions

- Should the app focus first on active voicemail capture, or importing old messages?
- Should families be able to create shared collections?
- What happens when a caller asks for their messages to be removed?
- Does the brand voice lean tender and memorial, or everyday and practical?
