# Carrier Connection Implementation Plan

There are two different things people mean by "carrier connection":

1. Access old voicemails that already exist on the user's current carrier voicemail box.
2. Capture future voicemails automatically after the user connects their number.

These require different implementations.

## Reality Check

A normal web app cannot enter a phone number and pull all historical voicemail audio from every mobile carrier. Most carriers do not expose a public consumer voicemail export API.

The production approach should support three connection methods:

- Manual import for old voicemail audio files.
- Conditional call forwarding for future voicemail capture.
- Direct carrier partnerships for historical voicemail access where available.

## Path 1: Conditional Call Forwarding

This is the best near-term production path for future voicemail capture.

### How It Works

1. User verifies their phone number.
2. App provisions a unique voicemail capture number for that user.
3. App shows carrier-specific conditional call forwarding instructions.
4. User enables forwarding for busy, unanswered, or unreachable calls.
5. Missed calls forward to the app's capture number.
6. Voice provider records the voicemail.
7. Provider sends webhook to the app.
8. App stores audio, transcribes it, spam-screens it, attaches it to a chronology, and sends a notification.

### Data Flow

```txt
Caller -> User phone rings -> User does not answer
       -> Carrier conditional forwarding
       -> App-owned voicemail number
       -> Voice provider webhook
       -> Store audio
       -> Transcribe
       -> Classify spam / unknown / saved
       -> Chronology + notification
```

### Required Backend Endpoints

```txt
POST /api/phone/verify/start
POST /api/phone/verify/confirm
POST /api/forwarding/provision
POST /api/voice/incoming
POST /api/voice/recording-completed
POST /api/voice/transcription-completed
GET  /api/voicemails
```

Current development implementation:

- `POST /api/forwarding/provision` exists.
- It requires a verified session token.
- It returns a development capture number, carrier-specific forwarding command, setup instructions, disable instructions, provider name, and expected recording webhook path.
- In production, this endpoint should provision or assign a real Twilio, Telnyx, Bandwidth, or Plivo number.

### Provider Options

- Twilio Programmable Voice.
- Telnyx Voice / SIP Connections.
- Bandwidth Voice.
- Plivo Voice.

Twilio and Telnyx are the easiest to prototype because both support phone numbers, call webhooks, and recordings.

## Path 2: Old Voicemail Import

This is the best near-term production path for historical voicemail.

### Supported User Flows

- Upload audio files exported from iPhone, Android, or email.
- Import Google Voice data export.
- Forward voicemail emails with audio attachments to a unique import address.
- Add native mobile share extension later so users can share a voicemail directly into Remember Their Voice.

### Data Flow

```txt
User exports voicemail audio
-> Uploads to app
-> App stores original audio
-> App asks for caller name/number if missing
-> App transcribes
-> App deduplicates
-> App adds to caller chronology
```

## Path 3: Direct Carrier Partnerships

This is the long-term "true carrier connection" path.

### What It Requires

- Business agreement with each carrier or aggregator.
- User consent flow required by the carrier.
- Access to voicemail metadata and audio retrieval APIs.
- Security review.
- Privacy review.
- Audit logs.
- Data deletion/export policy.

### Why This Is Later

Carrier integrations are not usually self-serve. They require partnerships, contracts, review, and sometimes custom APIs. Build the product first with manual import and forwarding capture, then use traction to pursue carrier access.

## Recommended MVP

1. Real SMS verification with Twilio.
2. Manual old voicemail import with audio storage.
3. Conditional call forwarding setup for future voicemail capture.
4. Webhook-based voicemail recording.
5. Transcription, spam filtering, and notifications.

## Implementation Checklist

- Provision a unique capture number per user or per region pool.
- Store user phone number, capture number, forwarding status, provider, and verification status.
- Generate carrier-specific forwarding instructions.
- Confirm forwarding by receiving a test forwarded call.
- Record voicemail audio.
- Download provider recording into private object storage.
- Run transcription.
- Run spam classifier.
- Match caller to contacts.
- Save to that caller's individual chronology.
- Notify user.
- Provide instructions to disable forwarding.

## Important Product Copy

Use clear wording:

- "Connect future voicemails" for forwarding-based capture.
- "Import old voicemails" for historical messages.
- Avoid promising "all past voicemails automatically" unless a direct provider/carrier import is connected for that user.
