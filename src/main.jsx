import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Archive,
  BellRing,
  Check,
  ChevronRight,
  Clock3,
  Crown,
  Download,
  FileAudio,
  Heart,
  Inbox,
  LockKeyhole,
  MoreHorizontal,
  Pause,
  Phone,
  Play,
  Search,
  Settings as SettingsIcon,
  ShieldAlert,
  ShieldCheck,
  Upload,
  UserPlus,
  UsersRound,
  Voicemail,
  Workflow,
} from 'lucide-react';
import './styles.css';
import logoUrl from './assets/logo.png';

const FREE_VOICE_LIMIT = 3;

const initialVoices = [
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

function App() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loginStep, setLoginStep] = useState('phone');
  const [connected, setConnected] = useState(false);
  const [authStatus, setAuthStatus] = useState({ loading: false, message: '', error: '', devCode: '' });
  const [authToken, setAuthToken] = useState('');
  const [connection, setConnection] = useState(null);
  const [voices, setVoices] = useState(initialVoices);
  const [activeTab, setActiveTab] = useState('voices');
  const [activeVoiceId, setActiveVoiceId] = useState('mom');
  const [showChronology, setShowChronology] = useState(false);
  const [plan, setPlan] = useState('free');
  const [query, setQuery] = useState('');
  const [playingId, setPlayingId] = useState('s2');
  const [notifications, setNotifications] = useState(true);
  const [carrierDraft, setCarrierDraft] = useState('att');
  const [forwardingConnection, setForwardingConnection] = useState(null);
  const [forwardingStatus, setForwardingStatus] = useState({ loading: false, message: '', error: '' });
  const [importDraft, setImportDraft] = useState({
    callerName: '',
    callerNumber: '',
    fileName: '',
    date: new Date().toISOString().slice(0, 10),
  });

  async function handleSendCode() {
    setAuthStatus({ loading: true, message: '', error: '', devCode: '' });
    try {
      const response = await apiRequest('/api/auth/start', { method: 'POST', body: { phone } });
      setPhone(response.phone);
      setLoginStep('code');
      setAuthStatus({
        loading: false,
        message: response.message,
        error: '',
        devCode: response.devCode || '',
      });
    } catch (error) {
      setAuthStatus({ loading: false, message: '', error: error.message, devCode: '' });
    }
  }

  async function handleVerifyAndConnect() {
    setAuthStatus({
      loading: true,
      message: 'Checking code and importing voicemail history...',
      error: '',
      devCode: authStatus.devCode,
    });
    try {
      const verified = await apiRequest('/api/auth/verify', {
        method: 'POST',
        body: { phone, code },
      });
      const backfill = await apiRequest('/api/voicemails/backfill', { token: verified.token });
      setPhone(verified.phone);
      setAuthToken(verified.token);
      setConnection(backfill.connection);
      setVoices(backfill.voices);
      setConnected(true);
      setAuthStatus({ loading: false, message: '', error: '', devCode: '' });
    } catch (error) {
      setAuthStatus({ loading: false, message: '', error: error.message, devCode: authStatus.devCode });
    }
  }

  async function handleProvisionForwarding() {
    setForwardingStatus({ loading: true, message: '', error: '' });
    try {
      const response = await apiRequest('/api/forwarding/provision', {
        method: 'POST',
        token: authToken,
        body: { carrier: carrierDraft },
      });
      setForwardingConnection(response.connection);
      setForwardingStatus({ loading: false, message: 'Carrier instructions are ready.', error: '' });
    } catch (error) {
      setForwardingStatus({ loading: false, message: '', error: error.message });
    }
  }

  function handleImportVoicemail() {
    const importedVoice = createImportedVoice(importDraft);
    if (!importedVoice) return;
    setVoices((current) => mergeImportedVoice(current, importedVoice));
    setActiveVoiceId(importedVoice.id);
    setShowChronology(true);
    setActiveTab('voices');
    setImportDraft({
      callerName: '',
      callerNumber: '',
      fileName: '',
      date: new Date().toISOString().slice(0, 10),
    });
  }

  function handleSaveVoice(voiceId) {
    setVoices((current) =>
      current.map((voice) =>
        voice.id === voiceId
          ? {
              ...voice,
              savedOnFree: true,
              contactStatus: 'Saved voice',
              messages: voice.messages.map((message) => ({ ...message, status: 'saved' })),
            }
          : voice
      )
    );
  }

  function handleMarkNotSpam(voiceId) {
    setVoices((current) =>
      current.map((voice) =>
        voice.id === voiceId
          ? {
              ...voice,
              contactStatus: 'Approved',
              messages: voice.messages.map((message) => ({
                ...message,
                status: 'review',
                tag: 'Review',
              })),
            }
          : voice
      )
    );
  }

  if (!connected) {
    return loginStep === 'phone' ? (
      <PhoneLogin
        phone={phone}
        authStatus={authStatus}
        onPhoneChange={setPhone}
        onSendCode={handleSendCode}
      />
    ) : (
      <VerificationCode
        phone={phone}
        code={code}
        authStatus={authStatus}
        onCodeChange={setCode}
        onVerify={handleVerifyAndConnect}
        onBack={() => setLoginStep('phone')}
        onResend={handleSendCode}
      />
    );
  }

  return (
    <MobileApp
      phone={phone}
      voices={voices}
      activeTab={activeTab}
      activeVoiceId={activeVoiceId}
      showChronology={showChronology}
      plan={plan}
      query={query}
      playingId={playingId}
      notifications={notifications}
      connection={connection}
      carrierDraft={carrierDraft}
      forwardingConnection={forwardingConnection}
      forwardingStatus={forwardingStatus}
      importDraft={importDraft}
      onTabChange={(tab) => {
        setActiveTab(tab);
        setShowChronology(false);
      }}
      onVoiceOpen={(voiceId) => {
        setActiveVoiceId(voiceId);
        setShowChronology(true);
      }}
      onBackToVoices={() => setShowChronology(false)}
      onPlanChange={setPlan}
      onQueryChange={setQuery}
      onPlayingChange={setPlayingId}
      onNotificationsChange={setNotifications}
      onCarrierDraftChange={setCarrierDraft}
      onProvisionForwarding={handleProvisionForwarding}
      onImportDraftChange={setImportDraft}
      onImportVoicemail={handleImportVoicemail}
      onSaveVoice={handleSaveVoice}
      onMarkNotSpam={handleMarkNotSpam}
    />
  );
}

function PhoneLogin({ phone, authStatus, onPhoneChange, onSendCode }) {
  return (
    <main className="entry-screen">
      <section className="entry-brand">
        <div className="logo-halo">
          <img src={logoUrl} alt="Remember Their Voice logo" />
        </div>
        <h1>Keep the voices you love, safely organized.</h1>
        <p>A digital sanctuary for memories</p>
      </section>

      <section className="entry-card">
        <label htmlFor="phone">Mobile number</label>
        <div className="phone-field">
          <span>+1</span>
          <input
            id="phone"
            value={phone}
            onChange={(event) => onPhoneChange(event.target.value)}
            placeholder="(555) 000-0000"
            inputMode="tel"
          />
        </div>
        <small>We'll send a secure code to verify your identity.</small>
        <button className="primary-action" onClick={onSendCode} disabled={authStatus.loading}>
          {authStatus.loading ? 'Sending code...' : 'Continue to Sanctuary'}
          <ChevronRight size={18} />
        </button>
        <AuthNote status={authStatus} />
      </section>

      <div className="entry-links">
        <button>Privacy First Policy</button>
        <button>Help & Support</button>
      </div>
    </main>
  );
}

function VerificationCode({ phone, code, authStatus, onCodeChange, onVerify, onBack, onResend }) {
  return (
    <main className="entry-screen verify-screen">
      <section className="entry-brand compact">
        <img src={logoUrl} alt="Remember Their Voice logo" />
        <p>Secure verification</p>
        <h1>Enter the code sent to your phone.</h1>
      </section>

      <section className="entry-card">
        <label htmlFor="code">Verification code</label>
        <input
          id="code"
          className="code-input"
          value={code}
          onChange={(event) => onCodeChange(event.target.value)}
          placeholder="123456"
          inputMode="numeric"
        />
        <small>We sent a 6-digit code to {phone}. Codes expire after 10 minutes.</small>
        <button className="primary-action" onClick={onVerify} disabled={authStatus.loading}>
          {authStatus.loading ? 'Connecting...' : 'Verify and continue'}
          <Voicemail size={18} />
        </button>
        <div className="split-actions">
          <button onClick={onBack}>Change number</button>
          <button onClick={onResend}>Send a new code</button>
        </div>
        <AuthNote status={authStatus} />
      </section>
    </main>
  );
}

function AuthNote({ status }) {
  if (!status.message && !status.error && !status.devCode) return null;
  return (
    <div className={status.error ? 'auth-note error' : 'auth-note'}>
      {status.error && <p>{status.error}</p>}
      {status.message && <p>{status.message}</p>}
      {status.devCode && <strong>Local test code: {status.devCode}</strong>}
    </div>
  );
}

function MobileApp(props) {
  const {
    voices,
    activeTab,
    activeVoiceId,
    showChronology,
    onTabChange,
  } = props;

  const activeVoice = voices.find((voice) => voice.id === activeVoiceId) || voices[0];
  const allMessages = voices.flatMap((voice) =>
    voice.messages.map((message) => ({ ...message, voice }))
  );

  let screen;
  if (activeTab === 'voices' && showChronology) {
    screen = <ChronologyScreen {...props} activeVoice={activeVoice} />;
  } else if (activeTab === 'voices') {
    screen = <VoicesScreen {...props} allMessages={allMessages} />;
  } else if (activeTab === 'inbox') {
    screen = <InboxScreen {...props} allMessages={allMessages} />;
  } else if (activeTab === 'import') {
    screen = <ImportScreen {...props} />;
  } else {
    screen = <SettingsScreen {...props} />;
  }

  return (
    <main className="mobile-shell">
      <AppTopBar />
      <section className="mobile-content">{screen}</section>
      <BottomNav activeTab={activeTab} onTabChange={onTabChange} />
    </main>
  );
}

function AppTopBar() {
  return (
    <header className="app-topbar">
      <div className="app-wordmark">
        <img src={logoUrl} alt="Remember Their Voice logo" />
        <span>Remember Their Voice</span>
      </div>
      <button className="round-icon" aria-label="Account">
        <span>CB</span>
      </button>
    </header>
  );
}

function VoicesScreen({ voices, allMessages, plan, query, onQueryChange, onVoiceOpen }) {
  const savedCount = voices.filter((voice) => voice.savedOnFree).length;
  const filteredVoices = voices.filter((voice) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    return [voice.name, voice.number, voice.relationship, voice.contactStatus].join(' ').toLowerCase().includes(term);
  });

  return (
    <section className="screen-stack">
      <div className="screen-heading">
        <h1>Your Saved Voices</h1>
        <p>A sanctuary for the stories and sounds of those you love.</p>
      </div>

      <div className="search-field">
        <Search size={18} />
        <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search by name or relationship..." />
      </div>

      <div className="summary-strip">
        <MetricMini label="Chronologies" value={voices.length} />
        <MetricMini label="Messages" value={allMessages.length} />
        <MetricMini label={plan === 'free' ? 'Free voices' : 'Plan'} value={plan === 'free' ? `${savedCount}/${FREE_VOICE_LIMIT}` : 'Complete'} />
      </div>

      <div className="voice-grid">
        {filteredVoices.map((voice, index) => (
          <VoiceCard key={voice.id} voice={voice} featured={index === 0} onClick={() => onVoiceOpen(voice.id)} />
        ))}
      </div>
    </section>
  );
}

function VoiceCard({ voice, featured, onClick }) {
  const latest = voice.messages[voice.messages.length - 1];
  return (
    <button className={featured ? 'voice-card featured' : 'voice-card'} onClick={onClick}>
      <div className="voice-avatar" style={{ backgroundColor: voice.color }}>
        {voice.name.slice(0, 1)}
      </div>
      <div className="voice-card-copy">
        <span className="overline">{latest?.isNew ? 'Recently recorded' : voice.contactStatus}</span>
        <h2>{voice.name}</h2>
        <p>
          {voice.relationship} · {voice.messages.length} recording{voice.messages.length === 1 ? '' : 's'}
        </p>
        <small>{latest?.title || 'Open chronology'}</small>
      </div>
      <ChevronRight size={20} />
    </button>
  );
}

function ChronologyScreen({
  activeVoice,
  playingId,
  onPlayingChange,
  onBackToVoices,
  onSaveVoice,
  onMarkNotSpam,
}) {
  const sortedMessages = [...activeVoice.messages].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <section className="screen-stack">
      <button className="text-action" onClick={onBackToVoices}>
        Back to voices
      </button>
      <div className="person-hero">
        <div className="voice-avatar large" style={{ backgroundColor: activeVoice.color }}>
          {activeVoice.name.slice(0, 1)}
        </div>
        <div>
          <p className="overline">Individual chronology</p>
          <h1>{activeVoice.name}</h1>
          <p>
            {activeVoice.number} · {activeVoice.messages.length} saved voicemail
            {activeVoice.messages.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="timeline-list">
        {sortedMessages.map((message) => (
          <VoicemailCard
            key={message.id}
            message={{ ...message, voice: activeVoice }}
            playing={playingId === message.id}
            onPlay={() => onPlayingChange(playingId === message.id ? '' : message.id)}
            onSaveVoice={() => onSaveVoice(activeVoice.id)}
            onMarkNotSpam={() => onMarkNotSpam(activeVoice.id)}
          />
        ))}
      </div>
    </section>
  );
}

function InboxScreen({
  allMessages,
  playingId,
  onPlayingChange,
  onVoiceOpen,
  onSaveVoice,
  onMarkNotSpam,
}) {
  const [inboxFilter, setInboxFilter] = useState('all');
  const messages = allMessages
    .filter((message) => {
      if (inboxFilter === 'new') return message.isNew;
      if (inboxFilter === 'review') return message.status === 'review';
      if (inboxFilter === 'spam') return message.status === 'spam';
      return true;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <section className="screen-stack">
      <div className="screen-heading">
        <h1>Voice Inbox</h1>
        <p>Recent preserved messages across all chronologies.</p>
      </div>
      <div className="chip-row">
        {[
          ['all', 'All Messages'],
          ['new', 'New'],
          ['review', 'Unknown'],
          ['spam', 'Spam'],
        ].map(([key, label]) => (
          <button key={key} className={inboxFilter === key ? 'active' : ''} onClick={() => setInboxFilter(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="timeline-list">
        {messages.map((message) => (
          <VoicemailCard
            key={message.id}
            message={message}
            playing={playingId === message.id}
            onPlay={() => onPlayingChange(playingId === message.id ? '' : message.id)}
            onOpenVoice={() => onVoiceOpen(message.voice.id)}
            onSaveVoice={() => onSaveVoice(message.voice.id)}
            onMarkNotSpam={() => onMarkNotSpam(message.voice.id)}
          />
        ))}
      </div>
    </section>
  );
}

function ImportScreen({ importDraft, onImportDraftChange, onImportVoicemail }) {
  return (
    <section className="screen-stack">
      <div className="screen-heading">
        <h1>Import old voicemail</h1>
        <p>Add exported audio files to a person’s chronology.</p>
      </div>

      <div className="import-dropzone">
        <FileAudio size={34} />
        <strong>{importDraft.fileName || 'Choose an audio file'}</strong>
        <p>.m4a, .mp3, .wav, .aac, or .amr</p>
        <label>
          Select file
          <input
            type="file"
            accept="audio/*,.m4a,.mp3,.wav,.aac,.amr"
            onChange={(event) =>
              onImportDraftChange((current) => ({
                ...current,
                fileName: event.target.files?.[0]?.name || '',
              }))
            }
          />
        </label>
      </div>

      <div className="form-card">
        <label>
          Caller name
          <input
            value={importDraft.callerName}
            onChange={(event) => onImportDraftChange((current) => ({ ...current, callerName: event.target.value }))}
            placeholder="Mom"
          />
        </label>
        <label>
          Caller phone
          <input
            value={importDraft.callerNumber}
            onChange={(event) => onImportDraftChange((current) => ({ ...current, callerNumber: event.target.value }))}
            placeholder="(555) 123-4567"
            inputMode="tel"
          />
        </label>
        <label>
          Voicemail date
          <input
            type="date"
            value={importDraft.date}
            onChange={(event) => onImportDraftChange((current) => ({ ...current, date: event.target.value }))}
          />
        </label>
        <button className="primary-action" onClick={onImportVoicemail}>
          Add to chronology
          <Upload size={18} />
        </button>
      </div>
    </section>
  );
}

function SettingsScreen({
  phone,
  plan,
  notifications,
  connection,
  carrierDraft,
  forwardingConnection,
  forwardingStatus,
  onPlanChange,
  onNotificationsChange,
  onCarrierDraftChange,
  onProvisionForwarding,
}) {
  return (
    <section className="screen-stack">
      <div className="screen-heading">
        <h1>Settings</h1>
        <p>Manage your connected number, carrier forwarding, and archive privacy.</p>
      </div>

      <section className="settings-card">
        <h2>Connected number</h2>
        <p>{phone}</p>
        <span>{connection?.provider || 'development-seed'} · verified</span>
      </section>

      <section className="settings-card">
        <h2>Carrier connection</h2>
        <p>Connect future voicemails with conditional call forwarding.</p>
        <label>
          Carrier
          <select value={carrierDraft} onChange={(event) => onCarrierDraftChange(event.target.value)}>
            <option value="att">AT&T</option>
            <option value="verizon">Verizon</option>
            <option value="tmobile">T-Mobile</option>
            <option value="googlevoice">Google Voice</option>
            <option value="other">Other carrier</option>
          </select>
        </label>
        <button className="primary-action" onClick={onProvisionForwarding} disabled={forwardingStatus.loading}>
          <Workflow size={18} />
          {forwardingStatus.loading ? 'Preparing...' : 'Prepare connection'}
        </button>
        {(forwardingConnection || forwardingStatus.message || forwardingStatus.error) && (
          <div className={forwardingStatus.error ? 'forwarding-card error' : 'forwarding-card'}>
            {forwardingStatus.error && <p>{forwardingStatus.error}</p>}
            {forwardingStatus.message && <p>{forwardingStatus.message}</p>}
            {forwardingConnection && (
              <>
                <div className="capture-number">
                  <span>Capture number</span>
                  <strong>{forwardingConnection.captureNumber}</strong>
                </div>
                <ol>
                  {forwardingConnection.instructions.map((instruction) => (
                    <li key={instruction}>{instruction}</li>
                  ))}
                </ol>
              </>
            )}
          </div>
        )}
      </section>

      <section className="settings-card">
        <h2>Plan</h2>
        <div className="segmented">
          <button className={plan === 'free' ? 'active' : ''} onClick={() => onPlanChange('free')}>Free</button>
          <button className={plan === 'complete' ? 'active' : ''} onClick={() => onPlanChange('complete')}>
            <Crown size={16} />
            Complete
          </button>
        </div>
      </section>

      <section className="settings-list">
        <SettingRow icon={<BellRing size={18} />} title="New voicemail alerts" value={notifications ? 'On' : 'Paused'} onClick={() => onNotificationsChange(!notifications)} />
        <SettingRow icon={<Archive size={18} />} title="Export archive" value="Audio and transcripts" />
        <SettingRow icon={<ShieldCheck size={18} />} title="Privacy controls" value="Encryption, delete, export" />
        <SettingRow icon={<Download size={18} />} title="Download all data" value="Prepare ZIP" />
      </section>
    </section>
  );
}

function VoicemailCard({ message, playing, onPlay, onOpenVoice, onSaveVoice, onMarkNotSpam }) {
  const isSpam = message.status === 'spam';
  const needsReview = message.status === 'review';

  return (
    <article className={message.isNew ? 'voicemail-card new' : 'voicemail-card'}>
      <button className="voice-avatar small" style={{ backgroundColor: message.voice.color }} onClick={onOpenVoice}>
        {message.voice.name.slice(0, 1)}
      </button>
      <div className="voicemail-body">
        <div className="message-title-row">
          <div>
            <h3>{message.voice.name}</h3>
            <span>{message.date}</span>
          </div>
          <button className="icon-plain" aria-label="More">
            <MoreHorizontal size={18} />
          </button>
        </div>
        <div className="player-row">
          <div className="wave-track">
            <span style={{ width: playing ? '52%' : '22%' }} />
            <small>{message.duration}</small>
          </div>
          <button className="play-button" onClick={onPlay} aria-label={playing ? 'Pause voicemail' : 'Play voicemail'}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
        </div>
        <p>{message.transcript}</p>
        <div className="message-meta">
          <span>{message.source}</span>
          <span>{message.tag}</span>
          {message.favorite && (
            <span className="favorite">
              <Heart size={14} />
              Favorite
            </span>
          )}
        </div>
        {(needsReview || isSpam) && (
          <div className="inline-actions">
            {needsReview && <button onClick={onSaveVoice}>Add to chronology</button>}
            {isSpam && <button onClick={onMarkNotSpam}>Not spam</button>}
          </div>
        )}
      </div>
    </article>
  );
}

function BottomNav({ activeTab, onTabChange }) {
  const items = [
    ['voices', 'Voices', UsersRound],
    ['inbox', 'Inbox', Inbox],
    ['import', 'Import', Upload],
    ['settings', 'Settings', SettingsIcon],
  ];

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map(([key, label, Icon]) => (
        <button key={key} className={activeTab === key ? 'active' : ''} onClick={() => onTabChange(key)}>
          <Icon size={20} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

function MetricMini({ label, value }) {
  return (
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function SettingRow({ icon, title, value, onClick }) {
  return (
    <button className="setting-row" onClick={onClick}>
      {icon}
      <span>
        <strong>{title}</strong>
        <small>{value}</small>
      </span>
      <ChevronRight size={18} />
    </button>
  );
}

function createImportedVoice(importDraft) {
  const callerName = importDraft.callerName.trim();
  const callerNumber = importDraft.callerNumber.trim();
  const fileName = importDraft.fileName.trim();
  if (!callerName || !fileName) return null;

  const id = `imported-${callerName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || Date.now()}`;
  return {
    id,
    name: callerName,
    number: callerNumber || 'Unknown number',
    relationship: 'Imported',
    color: '#24585b',
    savedOnFree: true,
    contactStatus: 'Imported voicemail',
    messages: [
      {
        id: `import-${Date.now()}`,
        title: fileName,
        date: formatImportDate(importDraft.date),
        duration: 'Imported',
        tag: 'Imported',
        favorite: false,
        status: 'saved',
        source: 'Manual import',
        spamScore: 0,
        isNew: false,
        transcript: 'Audio imported locally. Production transcription will add searchable text after upload.',
      },
    ],
  };
}

function mergeImportedVoice(currentVoices, importedVoice) {
  const existingIndex = currentVoices.findIndex(
    (voice) =>
      voice.name.toLowerCase() === importedVoice.name.toLowerCase() ||
      (importedVoice.number !== 'Unknown number' && voice.number === importedVoice.number)
  );

  if (existingIndex === -1) return [importedVoice, ...currentVoices];

  return currentVoices.map((voice, index) =>
    index === existingIndex
      ? {
          ...voice,
          savedOnFree: true,
          contactStatus: 'Imported voicemail',
          messages: [...importedVoice.messages, ...voice.messages],
        }
      : voice
  );
}

function formatImportDate(value) {
  if (!value) return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

async function apiRequest(path, options = {}) {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5176';
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

createRoot(document.getElementById('root')).render(<App />);
