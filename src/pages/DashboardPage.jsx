import { useEffect, useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Input from '../components/Input';
import SubscriptionManagement from '../components/SubscriptionManagement';
import OnboardMember, { GrantPackageForm } from '../components/OnboardMember';
import Pagination from '../components/Pagination';
import AdminNotifications from '../components/AdminNotifications';
import apiClient from '../services/apiClient';

const titles = {
  overview: 'Overview',
  users: 'Users',
  onboard: 'Onboard member',
  'deleted-accounts': 'Deleted accounts',
  faces: 'Face verifications',
  push: 'Notifications',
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
  const [deletedAccounts, setDeletedAccounts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [userQuery, setUserQuery] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userLimit, setUserLimit] = useState(20);
  const [userPaging, setUserPaging] = useState(null);
  const [facePage, setFacePage] = useState(1);
  const [faceLimit, setFaceLimit] = useState(20);
  const [facePaging, setFacePaging] = useState(null);
  const [deletedPage, setDeletedPage] = useState(1);
  const [deletedLimit, setDeletedLimit] = useState(20);
  const [deletedPaging, setDeletedPaging] = useState(null);
  const [subPage, setSubPage] = useState(1);
  const [subLimit, setSubLimit] = useState(20);
  const [subPaging, setSubPaging] = useState(null);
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
    const isFaces = section === 'faces';
    const isOverview = section === 'overview';
    apiClient
      .get('/admin/users', {
        params: {
          page: isOverview ? 1 : isFaces ? facePage : userPage,
          limit: isOverview ? 12 : isFaces ? faceLimit : userLimit,
          q: !isOverview && !isFaces && userQuery.trim() ? userQuery.trim() : undefined,
          hasFace: isFaces ? '1' : undefined,
        },
      })
      .then((response) => {
        setUsers(response.data?.data?.users || []);
        const paging = response.data?.pagination || null;
        if (isFaces) setFacePaging(paging);
        else if (!isOverview) setUserPaging(paging);
      })
      .catch(() => setUsers([]));
  }, [section, userPage, userLimit, userQuery, facePage, faceLimit]);

  useEffect(() => {
    if (section !== 'deleted-accounts') return;
    apiClient
      .get('/admin/deleted-accounts', { params: { page: deletedPage, limit: deletedLimit } })
      .then((response) => {
        setDeletedAccounts(response.data?.data?.accounts || []);
        setDeletedPaging(response.data?.pagination || null);
      })
      .catch(() => setDeletedAccounts([]));
  }, [section, deletedPage, deletedLimit]);

  useEffect(() => {
    if (section !== 'subscriptions') return;
    apiClient
      .get('/admin/subscriptions', { params: { page: subPage, limit: subLimit } })
      .then((response) => {
        setSubscriptions(response.data?.data?.subscriptions || []);
        setSubPaging(response.data?.pagination || null);
      })
      .catch(() => setSubscriptions([]));
  }, [section, subPage, subLimit]);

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

  const newestUsers = users;
  const faceUsers = users;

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

          {section === 'onboard' ? (
            <OnboardMember
              onCreated={() => {
                setSection('users');
                setUserPage(1);
              }}
            />
          ) : null}

          {section === 'users' ? (
            <>
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[220px] flex-1">
                  <Input
                    id="user-search"
                    label="Search members"
                    value={userQuery}
                    onChange={(event) => {
                      setUserQuery(event.target.value);
                      setUserPage(1);
                    }}
                    placeholder="Name, email, or phone"
                  />
                </div>
                <Button type="button" onClick={() => setSection('onboard')}>
                  Onboard member
                </Button>
              </div>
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
              pagination={userPaging}
              onPageChange={setUserPage}
              onLimitChange={(n) => {
                setUserLimit(n);
                setUserPage(1);
              }}
            />
            </>
          ) : null}

          {section === 'deleted-accounts' ? (
            <Table
              columns={[
                { key: 'name', label: 'Name' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Phone' },
                { key: 'reason', label: 'Reason' },
                { key: 'note', label: 'Details' },
                { key: 'deletedAt', label: 'Deleted' },
              ]}
              rows={deletedAccounts.map((row) => ({
                id: row.id,
                name: (
                  <button type="button" className="underline" onClick={() => openUser(row.id)}>
                    {row.name || '—'}
                  </button>
                ),
                email: row.email || '—',
                phone: row.phone || '—',
                reason: row.reasonLabel || row.reason || '—',
                note: row.note || '—',
                deletedAt: formatDate(row.deletedAt),
              }))}
              pagination={deletedPaging}
              onPageChange={setDeletedPage}
              onLimitChange={(n) => {
                setDeletedLimit(n);
                setDeletedPage(1);
              }}
            />
          ) : null}

          {section === 'faces' ? (
            <div className="flex flex-col gap-4">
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
            {facePaging ? (
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)]">
                <Pagination
                  page={facePaging.page}
                  pages={facePaging.pages}
                  total={facePaging.total}
                  limit={facePaging.limit}
                  onPageChange={setFacePage}
                  onLimitChange={(n) => {
                    setFaceLimit(n);
                    setFacePage(1);
                  }}
                />
              </div>
            ) : null}
            </div>
          ) : null}

          {section === 'push' ? (
            <AdminNotifications firebaseReady={firebaseReady} firebaseHint={firebaseHint} />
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
                pagination={subPaging}
                onPageChange={setSubPage}
                onLimitChange={(n) => {
                  setSubLimit(n);
                  setSubPage(1);
                }}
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
            <p>Phone: {detail.phone || '—'}</p>
            <p>Account: {detail.accountStatus}</p>
            {detail.accountStatus === 'deleted' ? (
              <>
                <p>Deleted: {formatDate(detail.deletedAt)}</p>
                <p>Delete reason: {detail.deletionReasonLabel || detail.deletionReason || '—'}</p>
                <p>Delete note: {detail.deletionNote || '—'}</p>
              </>
            ) : null}
            {detail.accountStatus !== 'deleted' ? (
              <GrantPackageForm userId={detail.id} onGranted={() => openUser(detail.id)} />
            ) : null}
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
