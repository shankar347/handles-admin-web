import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient from '../services/apiClient';
import Badge from './Badge';
import Button from './Button';
import Input from './Input';
import Modal from './Modal';
import PackageEditor from './PackageEditor';
import StatCard from './StatCard';
import Table from './Table';
import Pagination from './Pagination';

const formatDate = (value) => (value ? new Date(value).toLocaleString() : '—');
const formatInr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const statusTone = (status) => {
  if (status === 'active' || status === 'paid') return 'primary';
  return 'secondary';
};

const SubscriptionManagement = ({ mode = 'packages' }) => {
  const [packages, setPackages] = useState([]);
  const [stats, setStats] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [kindFilter, setKindFilter] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [editorOpen, setEditorOpen] = useState(mode === 'create');
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [pkgPage, setPkgPage] = useState(1);
  const [pkgLimit, setPkgLimit] = useState(10);
  const [pkgPaging, setPkgPaging] = useState(null);
  const [histPage, setHistPage] = useState(1);
  const [histLimit, setHistLimit] = useState(20);
  const [histPaging, setHistPaging] = useState(null);
  const [payPage, setPayPage] = useState(1);
  const [payLimit, setPayLimit] = useState(20);
  const [payPaging, setPayPaging] = useState(null);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3500);
  };

  const loadPackages = useCallback(async () => {
    const response = await apiClient.get('/admin/subscription-packages', {
      params: {
        q: query || undefined,
        status: statusFilter || undefined,
        kind: kindFilter || undefined,
        page: pkgPage,
        limit: pkgLimit,
      },
    });
    setPackages(response.data?.data?.packages || []);
    setStats(response.data?.data?.stats || null);
    setPkgPaging(response.data?.pagination || null);
  }, [kindFilter, pkgLimit, pkgPage, query, statusFilter]);

  const loadSubscriptions = useCallback(async () => {
    const response = await apiClient.get('/admin/subscriptions', {
      params: { page: histPage, limit: histLimit },
    });
    setSubscriptions(response.data?.data?.subscriptions || []);
    setHistPaging(response.data?.pagination || null);
  }, [histLimit, histPage]);

  const loadPayments = useCallback(async () => {
    const response = await apiClient.get('/admin/payments', {
      params: { page: payPage, limit: payLimit },
    });
    setPayments(response.data?.data?.payments || []);
    setPayPaging(response.data?.pagination || null);
  }, [payLimit, payPage]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (mode === 'packages' || mode === 'create') {
          await loadPackages();
        }
        if (mode === 'history') await loadSubscriptions();
        if (mode === 'transactions') await loadPayments();
      } catch (error) {
        if (mounted) showToast(error?.response?.data?.message || 'Failed to load');
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadPackages, loadPayments, loadSubscriptions, mode]);

  const filteredPackages = useMemo(() => packages, [packages]);

  const openCreate = () => {
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = async (id) => {
    const response = await apiClient.get(`/admin/subscription-packages/${id}`);
    setEditing(response.data?.data?.package || null);
    setEditorOpen(true);
  };

  const savePackage = async (payload) => {
    setBusy(true);
    try {
      if (editing?.id) {
        await apiClient.put(`/admin/subscription-packages/${editing.id}`, payload);
        showToast('Package updated — mobile will pick this up on next refresh');
      } else {
        await apiClient.post('/admin/subscription-packages', payload);
        showToast('Package created');
      }
      setEditorOpen(false);
      setEditing(null);
      await loadPackages();
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (pkg) => {
    const next = pkg.status === 'active' ? 'inactive' : 'active';
    await apiClient.patch(`/admin/subscription-packages/${pkg.id}/status`, { status: next });
    showToast(`Package marked ${next}`);
    await loadPackages();
  };

  const removePackage = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      const response = await apiClient.delete(
        `/admin/subscription-packages/${confirmDelete.id}`,
      );
      showToast(response.data?.message || 'Package removed');
      setConfirmDelete(null);
      await loadPackages();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Delete failed');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'history') {
    return (
      <div className="flex flex-col gap-4">
        {toast ? (
          <p className="rounded-[var(--radius-card)] bg-[var(--color-surfaceMuted)] px-3 py-2 text-sm">
            {toast}
          </p>
        ) : null}
        <Table
          columns={[
            { key: 'email', label: 'User' },
            { key: 'planName', label: 'Package' },
            { key: 'planId', label: 'Plan ID' },
            { key: 'status', label: 'Status' },
            { key: 'startsAt', label: 'Start' },
            { key: 'expiresAt', label: 'Expiry' },
          ]}
          rows={subscriptions.map((row) => ({
            ...row,
            id: row.id || `${row.email}-${row.planId}-${row.expiresAt}`,
            status: <Badge tone={statusTone(row.status)}>{row.status}</Badge>,
            startsAt: formatDate(row.startsAt),
            expiresAt: formatDate(row.expiresAt),
          }))}
          pagination={histPaging}
          onPageChange={setHistPage}
          onLimitChange={(n) => {
            setHistLimit(n);
            setHistPage(1);
          }}
        />
      </div>
    );
  }

  if (mode === 'transactions') {
    return (
      <div className="flex flex-col gap-4">
        {toast ? (
          <p className="rounded-[var(--radius-card)] bg-[var(--color-surfaceMuted)] px-3 py-2 text-sm">
            {toast}
          </p>
        ) : null}
        <Table
          columns={[
            { key: 'email', label: 'User' },
            { key: 'planId', label: 'Plan ID' },
            { key: 'amount', label: 'Amount' },
            { key: 'status', label: 'Status' },
            { key: 'provider', label: 'Provider' },
            { key: 'createdAt', label: 'Created' },
          ]}
          rows={payments.map((row) => ({
            ...row,
            amount: formatInr(row.amount),
            status: <Badge tone={statusTone(row.status)}>{row.status}</Badge>,
            createdAt: formatDate(row.createdAt),
          }))}
          pagination={payPaging}
          onPageChange={setPayPage}
          onLimitChange={(n) => {
            setPayLimit(n);
            setPayPage(1);
          }}
        />
      </div>
    );
  }

  if (mode === 'create') {
    return (
      <div className="flex flex-col gap-4">
        {toast ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surfaceMuted)] px-3 py-2 text-sm text-[var(--color-textPrimary)]">
            {toast}
          </p>
        ) : null}
        <p className="text-sm text-[var(--color-textSecondary)]">
          Every field here is what the Elite screen shows: name, badge, colors, weekly/monthly/yearly
          prices, and feature list. Set status to Active to publish on the app.
        </p>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <PackageEditor
            initial={null}
            busy={busy}
            onSubmit={savePackage}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {toast ? (
        <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surfaceMuted)] px-3 py-2 text-sm text-[var(--color-textPrimary)]">
          {toast}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total packages" value={stats?.totalPackages ?? '—'} />
        <StatCard label="Active packages" value={stats?.activePackages ?? '—'} />
        <StatCard label="Inactive packages" value={stats?.inactivePackages ?? '—'} />
        <StatCard label="Active subscribers" value={stats?.activeSubscribers ?? '—'} />
        <StatCard label="Subscription revenue" value={formatInr(stats?.revenueInr)} />
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <Input
            id="pkg-search"
            label="Search packages"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPkgPage(1);
            }}
            placeholder="Name, slug, badge…"
          />
        </div>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-[var(--color-textSecondary)]">Status</span>
          <select
            className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPkgPage(1);
            }}
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-[var(--color-textSecondary)]">Kind</span>
          <select
            className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            value={kindFilter}
            onChange={(e) => {
              setKindFilter(e.target.value);
              setPkgPage(1);
            }}
          >
            <option value="">All</option>
            <option value="subscription">Membership</option>
            <option value="boost">Boost</option>
          </select>
        </label>
        <Button type="button" variant="secondary" onClick={loadPackages}>
          Refresh
        </Button>
        <Button type="button" onClick={openCreate}>
          Create plan
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredPackages.map((pkg) => (
          <div
            key={pkg.id}
            className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-lg font-semibold" style={{ color: pkg.accentColor || undefined }}>
                  {pkg.name}
                </p>
                <p className="text-xs text-[var(--color-textSecondary)]">
                  {pkg.slug}
                  {pkg.badge ? ` · ${pkg.badge}` : ''}
                </p>
              </div>
              <Badge tone={statusTone(pkg.status)}>{pkg.status}</Badge>
            </div>
            <p className="text-sm text-[var(--color-textSecondary)]">
              {pkg.subtitle || pkg.description || 'No subtitle'}
            </p>
            <p className="text-sm font-medium">
              {(pkg.durations || [])
                .filter((d) => d.active !== false)
                .map((d) => {
                  const likes =
                    d.likeLimit == null || Number(d.likeLimit) < 0
                      ? '∞ likes'
                      : `${d.likeLimit} likes`;
                  const greets =
                    d.greetingLimit == null || Number(d.greetingLimit) < 0
                      ? '∞ greetings'
                      : `${d.greetingLimit} greetings`;
                  return `${formatInr(d.price)}/${d.duration} · ${likes} · ${greets}`;
                })
                .join(' · ') || 'No prices'}
            </p>
            <ul className="list-disc pl-4 text-sm text-[var(--color-textPrimary)]">
              {(pkg.features || [])
                .filter((f) => f.enabled !== false)
                .slice(0, 4)
                .map((f) => (
                  <li key={f.key || f.label}>{f.label}</li>
                ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={() => openEdit(pkg.id)}>
                Edit
              </Button>
              <Button type="button" variant="ghost" onClick={() => toggleStatus(pkg)}>
                {pkg.status === 'active' ? 'Deactivate' : 'Activate'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setConfirmDelete(pkg)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
      {pkgPaging ? (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)]">
          <Pagination
            page={pkgPaging.page}
            pages={pkgPaging.pages}
            total={pkgPaging.total}
            limit={pkgPaging.limit}
            onPageChange={setPkgPage}
            onLimitChange={(n) => {
              setPkgLimit(n);
              setPkgPage(1);
            }}
          />
        </div>
      ) : null}

      <Modal
        open={editorOpen}
        size="xl"
        title={editing ? `Edit ${editing.name}` : 'Create subscription package'}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
      >
        <PackageEditor
          initial={editing}
          busy={busy}
          onCancel={() => {
            setEditorOpen(false);
            setEditing(null);
          }}
          onSubmit={savePackage}
        />
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete package?"
        onClose={() => setConfirmDelete(null)}
      >
        {confirmDelete ? (
          <div className="flex flex-col gap-4 text-sm text-[var(--color-textPrimary)]">
            <p>
              You are about to remove <strong>{confirmDelete.name}</strong> ({confirmDelete.slug}).
            </p>
            <p className="text-[var(--color-textSecondary)]">
              If anyone has purchased this package, it will be archived instead of hard-deleted so
              payment history and active subscriptions stay intact. Archived packages cannot be
              purchased again.
            </p>
            <div className="flex gap-3">
              <Button type="button" onClick={removePackage} disabled={busy}>
                {busy ? 'Working…' : 'Confirm delete'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setConfirmDelete(null)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default SubscriptionManagement;
