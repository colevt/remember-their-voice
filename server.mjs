import http from 'node:http';
import crypto from 'node:crypto';
import https from 'node:https';

const port = Number(process.env.PORT || 5174);
const verificationStore = new Map();
const sessions = new Map();
const forwardingConnections = new Map();

const seedVoices = [
  {
    id: 'mom',
    name: 'Mom',
    number: '(801) 555-0148',
    relationship: 'Family',
    color: '#d85f49',
    savedOnFree: true,
    contactStatus: 'Synced contact',
    messages: [
      {
        id: 'm1',
        title: 'Birthday morning',
        date: 'Apr 17, 2026',
        duration: '0:46',
        tag: 'Birthday',
        favorite: true,
        status: 'saved',
        source: 'Backfilled',
        spamScore: 2,
        isNew: false,
        transcript:
          'Happy birthday, sweetheart. I hope today feels light and beautiful. Call me when you wake up.',
      },
      {
        id: 'm2',
        title: 'Recipe reminder',
        date: 'Mar 3, 2026',
        duration: '1:18',
        tag: 'Everyday',
        favorite: false,
        status: 'saved',
        source: 'Backfilled',
        spamScore: 1,
        isNew: false,
        transcript:
          'I forgot to say the soup needs lemon at the end. Just a little. It makes the whole thing sing.',
      },
    ],
  },
  {
    id: 'sam',
    name: 'Sam Rivera',
    number: '(720) 555-0192',
    relationship: 'Friend',
    color: '#287c7d',
    savedOnFree: true,
    contactStatus: 'Synced contact',
    messages: [
      {
        id: 's1',
        title: 'After the big meeting',
        date: 'Feb 24, 2026',
        duration: '0:32',
        tag: 'Encouragement',
        favorite: true,
        status: 'saved',
        source: 'Backfilled',
        spamScore: 3,
        isNew: false,
        transcript:
          'You did it. I know you were nervous, but I could hear how proud you were. Keep this one.',
      },
      {
        id: 's2',
        title: 'New voicemail received',
        date: 'Apr 28, 2026',
        duration: '0:27',
        tag: 'New',
        favorite: false,
        status: 'saved',
        source: 'Auto-saved',
        spamScore: 4,
        isNew: true,
        transcript:
          'Just landed and wanted you to know I made it. I will call you tonight after dinner.',
      },
    ],
  },
  {
    id: 'grandpa',
    name: 'Grandpa Lee',
    number: '(385) 555-0164',
    relationship: 'Family',
    color: '#7762a0',
    savedOnFree: true,
    contactStatus: 'Synced contact',
    messages: [
      {
        id: 'g1',
        title: 'Fishing story',
        date: 'Dec 22, 2025',
        duration: '2:04',
        tag: 'Story',
        favorite: true,
        status: 'saved',
        source: 'Backfilled',
        spamScore: 1,
        isNew: false,
        transcript:
          'I was thinking about that first trout you caught. You were so proud you barely slept that night.',
      },
    ],
  },
  {
    id: 'taylor',
    name: 'Taylor Kim',
    number: '(303) 555-0188',
    relationship: 'Coworker',
    color: '#5c7d3a',
    savedOnFree: false,
    contactStatus: 'Available with Complete',
    messages: [
      {
        id: 't1',
        title: 'Schedule change',
        date: 'Apr 12, 2026',
        duration: '0:41',
        tag: 'Work',
        favorite: false,
        status: 'locked',
        source: 'Backfilled',
        spamScore: 8,
        isNew: false,
        transcript:
          'Quick heads up that the project review moved to Thursday morning. Nothing urgent today.',
      },
    ],
  },
  {
    id: 'unknown',
    name: 'Unknown caller',
    number: '(303) 555-0177',
    relationship: 'Needs review',
    color: '#8d6f54',
    savedOnFree: false,
    contactStatus: 'Unknown number',
    messages: [
      {
        id: 'u1',
        title: 'Possible family number',
        date: 'Jan 11, 2026',
        duration: '0:59',
        tag: 'Review',
        favorite: false,
        status: 'review',
        source: 'Backfilled',
        spamScore: 18,
        isNew: false,
        transcript:
          'Hey, it is me. I found an old photo from the lake trip and thought you would want to see it.',
      },
    ],
  },
  {
    id: 'spam',
    name: 'Filtered voicemail',
    number: '(888) 555-0100',
    relationship: 'Spam filter',
    color: '#686868',
    savedOnFree: false,
    contactStatus: 'Filtered',
    messages: [
      {
        id: 'x1',
        title: 'Warranty offer',
        date: 'Apr 27, 2026',
        duration: '0:16',
        tag: 'Spam',
        favorite: false,
        status: 'spam',
        source: 'Auto-filtered',
        spamScore: 96,
        isNew: false,
        transcript:
          'Your vehicle warranty may be eligible for renewal. Press one to speak with an agent.',
      },
    ],
  },
];

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (request.method === 'OPTIONS') {
      return sendJson(response, 204, {});
    }

    if (request.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(response, 200, { ok: true, smsMode: smsMode() });
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/start') {
      const { phone } = await readJson(request);
      const normalizedPhone = normalizePhone(phone);
      if (!normalizedPhone) {
        return sendJson(response, 400, { error: 'Enter a valid US phone number.' });
      }

      const code = createCode();
      verificationStore.set(normalizedPhone, {
        code,
        attempts: 0,
        expiresAt: Date.now() + 10 * 60 * 1000,
      });

      const delivery = await sendVerificationCode(normalizedPhone, code);
      console.log(`[verification] ${normalizedPhone} code=${code} transport=${delivery.transport}`);

      return sendJson(response, 200, {
        ok: true,
        phone: normalizedPhone,
        transport: delivery.transport,
        message: delivery.message,
        devCode: delivery.transport === 'development-log' ? code : undefined,
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/verify') {
      const { phone, code } = await readJson(request);
      const normalizedPhone = normalizePhone(phone);
      const verification = verificationStore.get(normalizedPhone);

      if (!verification) {
        return sendJson(response, 404, { error: 'Send a verification code first.' });
      }
      if (Date.now() > verification.expiresAt) {
        verificationStore.delete(normalizedPhone);
        return sendJson(response, 410, { error: 'That code expired. Send a new one.' });
      }
      if (verification.attempts >= 5) {
        return sendJson(response, 429, { error: 'Too many attempts. Send a new code.' });
      }
      if (String(code).trim() !== verification.code) {
        verification.attempts += 1;
        return sendJson(response, 401, { error: 'That code is not correct.' });
      }

      verificationStore.delete(normalizedPhone);
      const token = crypto.randomBytes(24).toString('hex');
      sessions.set(token, { phone: normalizedPhone, createdAt: Date.now() });

      return sendJson(response, 200, {
        ok: true,
        token,
        phone: normalizedPhone,
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/voicemails/backfill') {
      const session = getSession(request);
      if (!session) {
        return sendJson(response, 401, { error: 'Verify your phone before importing voicemails.' });
      }

      return sendJson(response, 200, {
        ok: true,
        connection: {
          phone: session.phone,
          status: 'connected',
          provider: process.env.VOICEMAIL_PROVIDER || 'development-seed',
          importedCount: countMessages(seedVoices, 'Backfilled'),
          autoSaveEnabled: true,
        },
        voices: seedVoices,
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/forwarding/provision') {
      const session = getSession(request);
      if (!session) {
        return sendJson(response, 401, { error: 'Verify your phone before connecting voicemail.' });
      }

      const { carrier = 'other' } = await readJson(request);
      const connection = createForwardingConnection({ phone: session.phone, carrier });
      forwardingConnections.set(session.phone, connection);

      return sendJson(response, 201, {
        ok: true,
        connection,
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/voicemails/events') {
      const session = getSession(request);
      if (!session) {
        return sendJson(response, 401, { error: 'Verify your phone before receiving voicemail events.' });
      }

      const event = await readJson(request);
      const message = classifyIncomingVoicemail(event);
      return sendJson(response, 201, { ok: true, message });
    }

    return sendJson(response, 404, { error: 'Not found' });
  } catch (error) {
    console.error(error);
    return sendJson(response, 500, { error: 'Server error.' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Remember Their Voice API listening on http://127.0.0.1:${port}`);
  console.log(`SMS mode: ${smsMode()}`);
});

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error('Request body too large'));
      }
    });
    request.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
  });
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  response.end(JSON.stringify(body));
}

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  if (String(phone || '').startsWith('+') && digits.length >= 10) return `+${digits}`;
  return '';
}

function createCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function getSession(request) {
  const header = request.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : '';
  return sessions.get(token);
}

function countMessages(voices, source) {
  return voices.flatMap((voice) => voice.messages).filter((message) => message.source === source).length;
}

function createForwardingConnection({ phone, carrier }) {
  const captureNumber = process.env.CAPTURE_NUMBER || '+13855550199';
  const normalizedCarrier = String(carrier || 'other').toLowerCase();
  const carrierName = carrierLabels()[normalizedCarrier] || 'Other carrier';
  const code = forwardingCode({ carrier: normalizedCarrier, captureNumber });

  return {
    phone,
    carrier: normalizedCarrier,
    carrierName,
    captureNumber,
    status: 'setup-required',
    method: 'conditional-call-forwarding',
    instructions: [
      `Open the phone keypad on ${phone}.`,
      `Dial ${code} and press call.`,
      'Wait for the carrier confirmation tone or message.',
      'Use the test missed-call step in the app to confirm forwarding is active.',
    ],
    disableInstructions: [
      'Open the phone keypad.',
      `Dial ${disableForwardingCode(normalizedCarrier)} and press call.`,
      'Wait for the carrier confirmation tone or message.',
    ],
    provider: process.env.VOICE_PROVIDER || 'development-forwarding',
    nextWebhook: '/api/voice/recording-completed',
  };
}

function carrierLabels() {
  return {
    att: 'AT&T',
    verizon: 'Verizon',
    tmobile: 'T-Mobile',
    googlevoice: 'Google Voice',
    other: 'Other carrier',
  };
}

function forwardingCode({ carrier, captureNumber }) {
  if (carrier === 'verizon') return `*71${captureNumber}`;
  if (carrier === 'tmobile') return `**61*${captureNumber}#`;
  if (carrier === 'att') return `**004*${captureNumber}#`;
  if (carrier === 'googlevoice') return `Use Google Voice settings to forward unanswered calls to ${captureNumber}`;
  return `Forward unanswered/busy calls to ${captureNumber}`;
}

function disableForwardingCode(carrier) {
  if (carrier === 'verizon') return '*73';
  if (carrier === 'tmobile') return '##004#';
  if (carrier === 'att') return '##004#';
  return 'Use your carrier call-forwarding disable command';
}

function smsMode() {
  return hasTwilioConfig() ? 'twilio' : 'development-log';
}

function hasTwilioConfig() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER
  );
}

async function sendVerificationCode(phone, code) {
  if (!hasTwilioConfig()) {
    return {
      transport: 'development-log',
      message: 'Development mode: code generated locally and not sent by SMS.',
    };
  }

  await sendTwilioSms({
    to: phone,
    from: process.env.TWILIO_FROM_NUMBER,
    body: `Your Remember Their Voice verification code is ${code}. It expires in 10 minutes.`,
  });

  return {
    transport: 'twilio',
    message: 'Verification code sent by SMS.',
  };
}

function sendTwilioSms({ to, from, body }) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const payload = new URLSearchParams({ To: to, From: from, Body: body }).toString();
  const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

  return new Promise((resolve, reject) => {
    const request = https.request(
      {
        method: 'POST',
        hostname: 'api.twilio.com',
        path: `/2010-04-01/Accounts/${accountSid}/Messages.json`,
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (response) => {
        let bodyText = '';
        response.on('data', (chunk) => {
          bodyText += chunk;
        });
        response.on('end', () => {
          if (response.statusCode >= 200 && response.statusCode < 300) {
            resolve(JSON.parse(bodyText));
          } else {
            reject(new Error(`Twilio SMS failed with ${response.statusCode}: ${bodyText}`));
          }
        });
      }
    );
    request.on('error', reject);
    request.write(payload);
    request.end();
  });
}

function classifyIncomingVoicemail(event) {
  const transcript = String(event.transcript || '');
  const spamWords = ['warranty', 'press one', 'urgent offer', 'limited time', 'debt relief'];
  const spamScore = spamWords.some((word) => transcript.toLowerCase().includes(word)) ? 92 : 6;

  return {
    id: crypto.randomUUID(),
    title: event.title || 'New voicemail received',
    date: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    duration: event.duration || '0:30',
    tag: spamScore >= 80 ? 'Spam' : 'New',
    favorite: false,
    status: spamScore >= 80 ? 'spam' : 'saved',
    source: 'Auto-saved',
    spamScore,
    isNew: true,
    transcript: transcript || 'New voicemail audio received. Transcript is processing.',
  };
}
