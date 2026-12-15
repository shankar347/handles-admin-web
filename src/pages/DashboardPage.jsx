import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Input from '../components/Input';
import SubscriptionManagement from '../components/SubscriptionManagement';
import apiClient from '../services/apiClient';

const titles = {
  overview: 'Overview',
  users: 'Users',
  faces: 'Face verifications',
  push: 'Push notifications',
  moderation: 'Moderation',
  packages: 'Plans',
  'package-create': 'Create plan',
  'subscription-history': 'Plan history',
  'purchase-transactions': 'Payments',
  subscriptions: 'Subscribers',
  settings: 'Settings',
};

const formatDate = (value) => (value ? new Date(value).toLocaleString() : '—');

const FaceThumb = ({ src, name }) =>
  src ? (
    <img
      src={src}
      alt={name || 'Face'}
      className="h-12 w-12 rounded-full object-cover ring-1 ring-[var(--color-border)]"
    />
  ) : (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surfaceMuted)] text-xs text-[var(--color-textSecondary)]">
      —
    </div>
  );

const DashboardPage = ({ onLogout }) => {
  const [section, setSection] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [detail, setDetail] = useState(null);
  const [freeLikeLimit, setFreeLikeLimit] = useState('5');
  const [freeLikeLimitWoman, setFreeLikeLimitWoman] = useState('5');
  const [freeLikeLimitMan, setFreeLikeLimitMan] = useState('5');
  const [freeLikeReset, setFreeLikeReset] = useState('never');
  const [freeLikeResetDays, setFreeLikeResetDays] = useState('5');
  const [eliteEyebrow, setEliteEyebrow] = useState('Handles Premium');
  const [eliteTitle, setEliteTitle] = useState('Connect with more meaningful matches');
  const [eliteSubtitle, setEliteSubtitle] = useState(
    'Choose Plus, Premium, or Ultra — then pick weekly, monthly, or yearly billing.',
  );
  const [message, setMessage] = useState('');
  const [firebaseHint, setFirebaseHint] = useState('');
  const [firebaseReady, setFirebaseReady] = useState(null);
  const [pushTitle, setPushTitle] = useState('Handles update');
  const [pushBody, setPushBody] = useState('');
  const [pushBusy, setPushBusy] = useState(false);
  const [pushResult, setPushResult] = useState('');

  useEffect(() => {
    let mounted = true;
    apiClient
      .get('/admin/summary')
      .then((response) => {
        if (!mounted) return;
        const data = response.data?.data || null;
        setSummary(data);
        setFreeLikeLimit(String(data?.settings?.freeLikeLimit ?? 5));
        setFreeLikeLimitWoman(String(data?.settings?.freeLikeLimitWoman ?? 5));
        setFreeLikeLimitMan(String(data?.settings?.freeLikeLimitMan ?? 5));
        setFreeLikeReset(data?.settings?.freeLikeReset || 'never');
        setFreeLikeResetDays(String(data?.settings?.freeLikeResetDays ?? 5));
        setEliteEyebrow(data?.settings?.eliteEyebrow || 'Handles Premium');
        setEliteTitle(data?.settings?.eliteTitle || 'Connect with more meaningful matches');
        setEliteSubtitle(
          data?.settings?.eliteSubtitle ||
            'Choose Plus, Premium, or Ultra — then pick weekly, monthly, or yearly billing.',
        );
        setFirebaseReady(Boolean(data?.push?.configured));
        setFirebaseHint(data?.push?.hint || '');
      })
      .catch(() => {
        if (mounted) setSummary(null);
      });
    return () => {
      mounted = false;
    };
  }, [section]);

  useEffect(() => {
    if (section !== 'users' && section !== 'faces' && section !== 'overview') return;
    apiClient
      .get('/admin/users')
      .then((response) => {
        setUsers(response.data?.data?.users || []);
      })
      .catch(() => setUsers([]));
  }, [section]);

  useEffect(() => {
    if (section !== 'subscriptions') return;
    apiClient
      .get('/admin/subscriptions')
      .then((response) => {
        setSubscriptions(response.data?.data?.subscriptions || []);
      })
      .catch(() => setSubscriptions([]));
  }, [section]);

  const openUser = async (id) => {
    const response = await apiClient.get(`/admin/users/${id}`);
    setDetail(response.data?.data?.user || null);
  };

  const saveLimit = async () => {
    setMessage('');
    try {
      const response = await apiClient.patch('/admin/settings', {
        freeLikeLimit: Number(freeLikeLimit),
        freeLikeLimitWoman: Number(freeLikeLimitWoman),
        freeLikeLimitMan: Number(freeLikeLimitMan),
        freeLikeReset,
        freeLikeResetDays: Number(freeLikeResetDays),
        eliteEyebrow,
        eliteTitle,
        eliteSubtitle,
      });
      const saved = response.data?.data?.settings || {};
      setFreeLikeLimit(String(saved.freeLikeLimit ?? freeLikeLimit));
      setFreeLikeLimitWoman(String(saved.freeLikeLimitWoman ?? freeLikeLimitWoman));
      setFreeLikeLimitMan(String(saved.freeLikeLimitMan ?? freeLikeLimitMan));
      setFreeLikeReset(saved.freeLikeReset || freeLikeReset);
      setFreeLikeResetDays(String(saved.freeLikeResetDays ?? freeLikeResetDays));
      setEliteEyebrow(saved.eliteEyebrow || eliteEyebrow);
      setEliteTitle(saved.eliteTitle || eliteTitle);
      setEliteSubtitle(saved.eliteSubtitle || eliteSubtitle);
      setMessage('Saved');
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Could not save');
    }
  };

  const sendBroadcast = async () => {
    setPushResult('');
    setPushBusy(true);
    try {
      const response = await apiClient.post('/admin/push/broadcast', {
        title: pushTitle,
        body: pushBody,
      });
      const data = response.data?.data || {};
      setPushResult(
        data.dryRun
          ? `Not sent. Firebase is not configured on the live API. ${data.hint || firebaseHint || 'Add FIREBASE_SERVICE_ACCOUNT_JSON and restart.'} ${data.usersTargeted ?? 0} members would have been targeted.`
          : `Sent to ${data.sent ?? 0} device(s)` +
              (data.failed ? `, ${data.failed} failed` : '') +
              `. ${data.usersTargeted ?? 0} members targeted.`,
      );
      setPushBody('');
    } catch (error) {
      setPushResult(error?.response?.data?.message || 'Broadcast failed');
    } finally {
      setPushBusy(false);
    }
  };

  const newestUsers = useMemo(() => users.slice(0, 12), [users]);
  const faceUsers = useMemo(
    () => users.filter((user) => user.facePhotoUrl || user.faceVerified || user.photos?.length),
    [users],
  );

  const onboarding = summary?.onboarding || {};
  const face = summary?.face || {};
  const swipes = summary?.swipes || {};
  const subs = summary?.subscriptions || {};
  const matching = summary?.matching || {};

  return (
    <div className="flex min-h-screen bg-[var(--color-background)]">
      <Sidebar active={section} onSelect={setSection} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={titles[section]} onLogout={onLogout} />
        <main className="flex flex-col gap-4 p-6">
          {section === 'overview' ? (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Registered users"
                  value={onboarding.registered ?? '—'}
                  hint="Excludes the guide account"
                />
                <StatCard
                  label="Completed onboarding"
                  value={onboarding.onboardingComplete ?? '—'}
                  hint="Reached a finished profile"
                />
                <StatCard
                  label="Email verified"
                  value={onboarding.emailVerified ?? '—'}
                  hint={`${onboarding.emailUnverified ?? 0} still unverified`}
                />
                <StatCard
                  label="Reached Home"
                  value={onboarding.homeReached ?? '—'}
                  hint="After email verification"
                />
                <StatCard
                  label="Free likes used"
                  value={swipes.freeLikesUsed ?? '—'}
                  hint={`Limit ${swipes.limit ?? 10}`}
                />
                <StatCard
                  label="Likes exhausted"
                  value={swipes.exhausted ?? '—'}
                  hint={`${swipes.purchasedAfterExhaust ?? 0} then bought a package`}
                />
                <StatCard
                  label="Mutual matches"
                  value={matching.matches ?? '—'}
                  hint={`${matching.likes ?? 0} likes total`}
                />
                <StatCard
                  label="Messages"
                  value={matching.messages ?? '—'}
                  hint={`${matching.activeConversations ?? 0} conversations`}
                />
              </div>

              <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--color-textPrimary)]">
                    Newest members
                  </h2>
                  <Button type="button" variant="ghost" onClick={() => setSection('users')}>
                    View all
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {newestUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => openUser(user.id)}
                      className="flex items-center gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] p-3 text-left hover:bg-[var(--color-surfaceMuted)]"
                    >
                      <FaceThumb src={user.facePhotoUrl || user.photos?.[0]} name={user.name} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--color-textPrimary)]">
                          {user.name || user.email}
                        </p>
                        <p className="truncate text-xs text-[var(--color-textSecondary)]">{user.email}</p>
                        <p className="text-xs text-[var(--color-textSecondary)]">
                          {formatDate(user.createdAt)} ·{' '}
                          {user.faceVerified ? 'Face verified' : 'Face pending'}
                        </p>
                      </div>
                    </button>
                  ))}
                  {!newestUsers.length ? (
                    <p className="text-sm text-[var(--color-textSecondary)]">No members yet.</p>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}

          {section === 'moderation' ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Face verified"
                value={face.verified ?? '—'}
                hint={`${onboarding.faceSkipped ?? 0} skipped`}
              />
              <StatCard
                label="Not verified"
                value={face.unverified ?? '—'}
                hint={`${onboarding.faceIncomplete ?? 0} have not started`}
              />
              <StatCard
                label="Verification attempts"
                value={face.attempts ?? '—'}
                hint="Status and time only"
              />
              <StatCard
                label="Successful attempts"
                value={face.successful ?? '—'}
                hint={`${face.failed ?? 0} failed`}
              />
            </div>
          ) : null}

          {section === 'users' ? (
            <Table
              columns={[
                { key: 'face', label: 'Face' },
                { key: 'email', label: 'Email' },
                { key: 'name', label: 'Name' },
                { key: 'joined', label: 'Joined' },
                { key: 'emailVerified', label: 'Email' },
                { key: 'faceStatus', label: 'Face status' },
                { key: 'onboarding', label: 'Onboarding' },
                { key: 'status', label: 'Account' },
              ]}
              rows={users.map((user) => ({
                id: user.id,
                face: <FaceThumb src={user.facePhotoUrl || user.photos?.[0]} name={user.name} />,
                email: (
                  <button type="button" className="underline" onClick={() => openUser(user.id)}>
                    {user.email}
                  </button>
                ),
                name: user.name || '—',
                joined: formatDate(user.createdAt),
                emailVerified: user.emailVerified ? 'Verified' : 'Unverified',
                faceStatus: user.faceVerified
                  ? 'Verified'
                  : user.faceSkipped
                    ? 'Skipped'
                    : 'Incomplete',
                onboarding: user.onboardingComplete ? 'Complete' : 'In progress',
                status: user.status,
              }))}
            />
          ) : null}

          {section === 'faces' ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {faceUsers.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => openUser(user.id)}
                  className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] text-left hover:shadow-[var(--shadow-md)]"
                >
                  <div className="aspect-square bg-[var(--color-surfaceMuted)]">
                    {user.facePhotoUrl || user.photos?.[0] ? (
                      <img
                        src={user.facePhotoUrl || user.photos[0]}
                        alt={user.name || user.email}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-[var(--color-textSecondary)]">
                        No photo
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 p-3">
                    <p className="truncate font-semibold text-[var(--color-textPrimary)]">
                      {user.name || 'Unnamed'}
                    </p>
                    <p className="truncate text-xs text-[var(--color-textSecondary)]">{user.email}</p>
                    <p className="text-xs text-[var(--color-textSecondary)]">
                      {user.city || 'City n/a'} · {formatDate(user.createdAt)}
                    </p>
                    <Badge>
                      {user.faceVerified
                        ? 'Verified'
                        : user.faceSkipped
                          ? 'Skipped'
                          : 'Incomplete'}
                    </Badge>
                  </div>
                </button>
              ))}
              {!faceUsers.length ? (
                <p className="text-sm text-[var(--color-textSecondary)]">
                  No face photos yet. New verifications appear here automatically.
                </p>
              ) : null}
            </div>
          ) : null}

          {section === 'push' ? (
            <div className="max-w-xl rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <p className="mb-4 text-sm text-[var(--color-textSecondary)]">
                Send one Firebase push to every member who has registered a device. Also creates an
                in-app notification.
              </p>
              {firebaseReady === false ? (
                <p className="mb-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surfaceMuted)] px-3 py-2 text-sm text-[var(--color-textPrimary)]">
                  {firebaseHint ||
                    'Push cannot send until the live API has a Firebase Admin service account. Add FIREBASE_SERVICE_ACCOUNT_JSON (the full JSON from Firebase Console → Project settings → Service accounts) and restart the server.'}
                </p>
              ) : null}
              <Input
                id="pushTitle"
                label="Title"
                value={pushTitle}
                onChange={(event) => setPushTitle(event.target.value)}
                maxLength={80}
              />
              <label
                htmlFor="pushBody"
                className="mt-4 mb-1 block text-sm font-medium text-[var(--color-textPrimary)]"
              >
                Message
              </label>
              <textarea
                id="pushBody"
                rows={4}
                maxLength={240}
                value={pushBody}
                onChange={(event) => setPushBody(event.target.value)}
                placeholder="Write the notification body…"
                className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-textPrimary)] outline-none focus:border-[var(--color-primary)]"
              />
              <p className="mt-1 text-xs text-[var(--color-textSecondary)]">
                {pushBody.length}/240
              </p>
              <div className="mt-4">
                <Button
                  type="button"
                  disabled={pushBusy || !pushTitle.trim() || !pushBody.trim()}
                  onClick={sendBroadcast}
                >
                  {pushBusy ? 'Sending…' : 'Send push to all'}
                </Button>
              </div>
              {pushResult ? (
                <p className="mt-3 text-sm text-[var(--color-textSecondary)]">{pushResult}</p>
              ) : null}
            </div>
          ) : null}

          {section === 'packages' ? <SubscriptionManagement mode="packages" /> : null}
          {section === 'package-create' ? <SubscriptionManagement mode="create" /> : null}
          {section === 'subscription-history' ? (
            <SubscriptionManagement mode="history" />
          ) : null}
          {section === 'purchase-transactions' ? (
            <SubscriptionManagement mode="transactions" />
          ) : null}

          {section === 'subscriptions' ? (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Free trial" value={subs.trial ?? '—'} />
                <StatCard label="Active" value={subs.active ?? '—'} />
                <StatCard label="Expired" value={subs.expired ?? '—'} />
                <StatCard label="Cancelled" value={subs.cancelled ?? '—'} />
                <StatCard label="Expiring in 5 days" value={subs.expiringIn5Days ?? '—'} />
                <StatCard label="Expiring tomorrow" value={subs.expiringTomorrow ?? '—'} />
                <StatCard label="Renewed" value={subs.renewed ?? '—'} />
              </div>
              <Table
                columns={[
                  { key: 'email', label: 'User' },
                  { key: 'planName', label: 'Package' },
                  { key: 'status', label: 'Status' },
                  { key: 'startsAt', label: 'Start' },
                  { key: 'expiresAt', label: 'Expiry' },
                ]}
                rows={subscriptions.map((row) => ({
                  ...row,
                  status: <Badge>{row.status}</Badge>,
                  startsAt: formatDate(row.startsAt),
                  expiresAt: formatDate(row.expiresAt),
                }))}
              />
            </>
          ) : null}

          {section === 'settings' ? (
            <div className="flex max-w-xl flex-col gap-4">
              <p className="text-sm text-[var(--color-textSecondary)]">
                Free likes by gender, and how often the allowance resets. Paid plans still get unlimited likes.
              </p>
              <Input
                id="freeLikeLimitWoman"
                label="Free likes for women"
                type="number"
                min="1"
                max="1000"
                value={freeLikeLimitWoman}
                onChange={(event) => setFreeLikeLimitWoman(event.target.value)}
              />
              <Input
                id="freeLikeLimitMan"
                label="Free likes for men"
                type="number"
                min="1"
                max="1000"
                value={freeLikeLimitMan}
                onChange={(event) => setFreeLikeLimitMan(event.target.value)}
              />
              <Input
                id="freeLikeLimit"
                label="Free likes for other / non-binary"
                type="number"
                min="1"
                max="1000"
                value={freeLikeLimit}
                onChange={(event) => setFreeLikeLimit(event.target.value)}
              />
              <label className="flex flex-col gap-2 text-sm" htmlFor="freeLikeReset">
                <span className="font-medium text-[var(--color-textSecondary)]">
                  Reset free likes
                </span>
                <select
                  id="freeLikeReset"
                  className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[var(--color-textPrimary)] outline-none"
                  value={freeLikeReset}
                  onChange={(event) => setFreeLikeReset(event.target.value)}
                >
                  <option value="never">Never (lifetime total)</option>
                  <option value="daily">Every day</option>
                  <option value="every_5_days">Every 5 days</option>
                  <option value="weekly">Every week</option>
                  <option value="monthly">Every month</option>
                  <option value="custom">Custom number of days</option>
                </select>
              </label>
              {freeLikeReset === 'custom' ? (
                <Input
                  id="freeLikeResetDays"
                  label="Reset every (days)"
                  type="number"
                  min="1"
                  max="365"
                  value={freeLikeResetDays}
                  onChange={(event) => setFreeLikeResetDays(event.target.value)}
                />
              ) : null}
              <Input
                id="eliteEyebrow"
                label="Elite page eyebrow"
                value={eliteEyebrow}
                onChange={(event) => setEliteEyebrow(event.target.value)}
              />
              <Input
                id="eliteTitle"
                label="Elite page title"
                value={eliteTitle}
                onChange={(event) => setEliteTitle(event.target.value)}
              />
              <label className="flex flex-col gap-2 text-sm">
                <span className="font-medium text-[var(--color-textSecondary)]">
                  Elite page subtitle
                </span>
                <textarea
                  rows={3}
                  className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2"
                  value={eliteSubtitle}
                  onChange={(event) => setEliteSubtitle(event.target.value)}
                />
              </label>
              <div>
                <Button type="button" onClick={saveLimit}>
                  Save
                </Button>
              </div>
              {message ? (
                <p className="text-sm text-[var(--color-textSecondary)]">{message}</p>
              ) : null}
            </div>
          ) : null}
        </main>
      </div>

      <Modal open={Boolean(detail)} title={detail?.email || 'User'} onClose={() => setDetail(null)}>
        {detail ? (
          <div className="flex flex-col gap-3 text-sm text-[var(--color-textPrimary)]">
            <div className="flex items-start gap-3">
              <FaceThumb src={detail.facePhotoUrl || detail.photos?.[0]} name={detail.name} />
              <div>
                <p className="font-semibold">{detail.name || 'Unnamed'}</p>
                <p className="text-[var(--color-textSecondary)]">
                  {detail.city || 'City n/a'} · {detail.gender || 'Gender n/a'}
                </p>
              </div>
            </div>
            {detail.facePhotoUrl || detail.photos?.length ? (
              <div className="flex flex-wrap gap-2">
                {detail.facePhotoUrl ? (
                  <img
                    src={detail.facePhotoUrl}
                    alt="Face verification"
                    className="h-28 w-28 rounded-[12px] object-cover"
                  />
                ) : null}
                {(detail.photos || []).slice(0, 4).map((photo) => (
                  <img
                    key={photo}
                    src={photo}
                    alt="Profile"
                    className="h-28 w-28 rounded-[12px] object-cover"
                  />
                ))}
              </div>
            ) : null}
            <p>Registered: {formatDate(detail.registeredAt)}</p>
            <p>Email: {detail.emailVerified ? 'Verified' : 'Unverified'}</p>
            <p>
              Face:{' '}
              {detail.faceVerified
                ? `Verified ${formatDate(detail.faceVerifiedAt)}`
                : detail.faceSkipped
                  ? 'Skipped'
                  : 'Incomplete'}
            </p>
            <p>Onboarding: {detail.onboardingComplete ? 'Complete' : 'In progress'}</p>
            <p>Home: {formatDate(detail.homeReachedAt)}</p>
            <p>
              Free likes: {detail.freeLikesUsed} used, {detail.freeLikesRemaining} remaining
            </p>
            <p>
              Package: {detail.subscription?.planName || 'Free'} ({detail.subscription?.status})
            </p>
            <p>
              Trial: {formatDate(detail.trialStartsAt)} → {formatDate(detail.trialExpiresAt)}
            </p>
            <p>Subscription expiry: {formatDate(detail.subscription?.expiresAt)}</p>
            <p>Matches: {detail.matchCount}</p>
            <p>Account: {detail.accountStatus}</p>
            <p>
              Latest face checks:{' '}
              {detail.faceAttempts
                ?.map(
                  (attempt) =>
                    `${attempt.success ? 'pass' : 'fail'} ${formatDate(attempt.createdAt)}`,
                )
                .join(', ') || 'None'}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default DashboardPage;
