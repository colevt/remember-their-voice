# Remember Their Voice Production Readiness

This app now has the right shape: phone verification, verified-session gating, voicemail backfill API, chronology UI, spam review, unknown review, and plan limits. To make it fully work with real phone numbers and old voicemails, the app needs production providers and persistent infrastructure.

## The Short Truth

There is no universal API that lets a web app enter a phone number and automatically pull every old voicemail from every carrier. A production version needs supported retrieval paths.

The realistic launch path is:

1. Use SMS verification to prove the user owns the phone number.
2. Let users import old voicemails manually from files at first.
3. Add call forwarding to capture future voicemails automatically.
4. Add carrier or Google Voice integrations later where available.

## Real Number Testing

### What We Can Test Now

- Real phone verification if Twilio credentials are configured.
- Correct-code and wrong-code behavior.
- Verified session creation.
- Voicemail backfill API behavior.
- UI loading all returned voicemail records.

### What We Cannot Magically Test Yet

- Pulling old voicemails directly from a carrier account without a provider integration.
- Reading visual voicemail from a user's phone through a browser.
- Accessing phone voicemail history without user-authorized upload, carrier support, or a forwarding provider.

## Required Production Services

### 1. SMS Verification

Current code supports Twilio Messaging with these variables:

```bash
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_FROM_NUMBER=+15551234567
```

Production upgrades:

- Use a dedicated verification service or hardened OTP table.
- Store hashed verification codes instead of plain codes.
- Add rate limits by phone number, IP, and device.
- Add abuse monitoring.
- Add resend cooldowns.

### 2. Old Voicemail Import

Fastest production path:

- Add audio file upload.
- Accept `.m4a`, `.mp3`, `.wav`, `.aac`, and `.amr`.
- Let users upload exported voicemails from iPhone, Android, Google Voice, email, or carrier portals.
- Extract duration and metadata.
- Transcribe audio.
- Match caller by uploaded metadata when available, or ask the user to label the voice.

Provider-backed path:

- Carrier partnerships where possible.
- Google Voice export/import support.
- Email ingestion for voicemails delivered as attachments.

### 3. Future Voicemail Capture

Most realistic early solution:

- Issue each user a forwarding number.
- User forwards unanswered calls to that number.
- Provider records voicemail audio.
- Provider webhook posts the new voicemail to the app.
- App stores audio, transcribes it, classifies spam, attaches it to a chronology, and sends a notification.

Needed endpoint:

```txt
POST /api/voicemails/events
```

The current app already includes this route shape in development.

### 4. Storage

Use:

- Postgres for users, phone numbers, callers, voicemails, sessions, plans, and audit events.
- Object storage for audio files.
- Encryption at rest.
- Signed URLs for audio playback.
- Backups and restore tests.

### 5. Transcription

Pipeline:

- Store original audio.
- Queue transcription job.
- Save transcript and confidence.
- Run spam classification.
- Add message to chronology or review queue.

### 6. Notifications

Use native push for mobile apps and web push for browser support.

Rules:

- Notify for important saved voicemails.
- Do not notify for likely spam.
- Use softer alerts for unknown callers.
- Hide transcript previews by default on lock screens.

### 7. Billing

Plans:

- Free: limited saved people.
- Complete: all contact chronologies and approved unknown callers.

Needed:

- Billing provider integration.
- Subscription status webhook.
- Feature gate on backend, not only frontend.

### 8. Security And Compliance

Must-have before launch:

- User consent copy for voicemail capture and storage.
- Delete account and delete voicemail controls.
- Export all data.
- Audit log for sensitive actions.
- Encrypted audio storage.
- Least-privilege service credentials.
- Privacy policy and terms.
- Review of call recording, voicemail, biometric, TCPA, CCPA/GDPR, and state privacy rules.

## Recommended Build Order

### Phase 1: Real Login

- Configure Twilio.
- Test real SMS delivery.
- Replace local in-memory sessions with database sessions.
- Add resend and rate limits.

### Phase 2: Manual Old Voicemail Import

- Add upload UI.
- Store uploaded audio.
- Let user assign caller name/number.
- Add imported audio to chronology.

### Phase 3: Future Capture

- Add forwarding-number provisioning.
- Add voicemail provider webhook.
- Auto-save new voicemail events.
- Send notification after spam screening.

### Phase 4: Production Data

- Add database.
- Add object storage.
- Add background jobs.
- Add transcription.
- Add billing.

## How To Test With Your Own Number

1. Configure Twilio credentials in a local `.env` file.
2. Start the API and frontend.
3. Enter your phone number.
4. Confirm before sending the SMS.
5. Enter the code received by SMS.
6. Verify that the dashboard opens only after the correct code.

To test old voicemails, export or save a voicemail audio file from your phone, then use the manual import feature once it is added.
