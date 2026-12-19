import { useEffect, useMemo, useState } from 'react';
import apiClient from '../services/apiClient';
import Button from './Button';
import Input from './Input';
import Pagination from './Pagination';

const GENDERS = [
  { id: 'Woman', label: 'Women' },
  { id: 'Man', label: 'Men' },
  { id: 'Non-binary', label: 'Non-binary' },
];

const AdminNotifications = ({ firebaseReady, firebaseHint }) => {
  const [title, setTitle] = useState('Handles update');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('all');
  const [genders, setGenders] = useState(['Woman']);
  const [query, setQuery] = useState('');
  const [listGender, setListGender] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [paging, setPaging] = useState(null);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  useEffect(() => {
    if (audience !== 'users') return undefined;
    let mounted = true;
    apiClient
      .get('/admin/users', {
        params: {
          page,
          limit,
          q: query.trim() || undefined,
          gender: listGender || undefined,
        },
      })
      .then((response) => {
        if (!mounted) return;
        setUsers(response.data?.data?.users || []);
        setPaging(response.data?.pagination || null);
      })
      .catch(() => {
        if (!mounted) return;
        setUsers([]);
      });
    return () => {
      mounted = false;
    };
  }, [audience, listGender, limit, page, query]);

  const toggleGender = (id) => {
    setGenders((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
  };

  const toggleUser = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pageIds = useMemo(() => users.map((user) => user.id), [users]);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const togglePage = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allOnPage) pageIds.forEach((id) => next.delete(id));
      else pageIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const send = async () => {
    setResult('');
    setBusy(true);
    try {
      const payload = {
        title: title.trim(),
        body: body.trim(),
        audience,
      };
      if (audience === 'gender') payload.genders = genders;
      if (audience === 'users') payload.userIds = [...selected];
      const response = await apiClient.post('/admin/push/broadcast', payload);
      const data = response.data?.data || {};
      setResult(
        data.dryRun
          ? `Not sent. Firebase is not configured. ${data.hint || firebaseHint || ''} ${data.usersTargeted ?? 0} members would be targeted.`
          : `Sent to ${data.sent ?? 0} device(s)` +
              (data.failed ? `, ${data.failed} failed` : '') +
              `. ${data.usersTargeted ?? 0} members targeted.`,
      );
      if (!data.dryRun) setBody('');
    } catch (error) {
      setResult(error?.response?.data?.message || 'Send failed');
    } finally {
      setBusy(false);
    }
  };

  const canSend =
    title.trim() &&
    body.trim() &&
    !busy &&
    (audience === 'all' ||
      (audience === 'gender' && genders.length > 0) ||
      (audience === 'users' && selected.size > 0));

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <p className="mb-4 text-sm text-[var(--color-textSecondary)]">
          Send a Firebase push and an in-app alert. Target everyone, one or more genders, or pick
          specific members.
        </p>
        {firebaseReady === false ? (
          <p className="mb-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surfaceMuted)] px-3 py-2 text-sm">
            {firebaseHint ||
              'Push cannot send until the API has a Firebase Admin service account.'}
          </p>
        ) : null}

        <Input
          id="notify-title"
          label="Title"
          value={title}
          maxLength={80}
          onChange={(event) => setTitle(event.target.value)}
        />
        <label className="mt-4 mb-1 block text-sm font-medium text-[var(--color-textPrimary)]" htmlFor="notify-body">
          Message
        </label>
        <textarea
          id="notify-body"
          rows={4}
          maxLength={240}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write the notification…"
          className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
        />
        <p className="mt-1 text-xs text-[var(--color-textSecondary)]">{body.length}/240</p>

        <p className="mt-5 mb-2 text-sm font-medium text-[var(--color-textPrimary)]">Send to</p>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All members' },
            { id: 'gender', label: 'By gender' },
            { id: 'users', label: 'Selected users' },
          ].map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => setAudience(row.id)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                audience === row.id
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-textOnPrimary)]'
                  : 'border-[var(--color-border)] text-[var(--color-textSecondary)]'
              }`}
            >
              {row.label}
            </button>
          ))}
        </div>

        {audience === 'gender' ? (
          <div className="mt-4 flex flex-wrap gap-3">
            {GENDERS.map((row) => (
              <label key={row.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={genders.includes(row.id)}
                  onChange={() => toggleGender(row.id)}
                />
                {row.label}
              </label>
            ))}
          </div>
        ) : null}

        <div className="mt-5">
          <Button type="button" disabled={!canSend} onClick={send}>
            {busy
              ? 'Sending…'
              : audience === 'users'
                ? `Send to ${selected.size} selected`
                : audience === 'gender'
                  ? 'Send to selected genders'
                  : 'Send to all members'}
          </Button>
        </div>
        {result ? <p className="mt-3 text-sm text-[var(--color-textSecondary)]">{result}</p> : null}
      </div>

      {audience === 'users' ? (
        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="mb-3 flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1">
              <Input
                id="notify-user-search"
                label="Search members"
                value={query}
                placeholder="Name, email, phone"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium text-[var(--color-textSecondary)]">Gender</span>
              <select
                className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
                value={listGender}
                onChange={(event) => {
                  setListGender(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All</option>
                {GENDERS.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.label}
                  </option>
                ))}
              </select>
            </label>
            <Button type="button" variant="ghost" onClick={() => setSelected(new Set())}>
              Clear selection ({selected.size})
            </Button>
          </div>

          <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)]">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-surfaceMuted)] text-[var(--color-textSecondary)]">
                <tr>
                  <th className="px-4 py-3">
                    <input type="checkbox" checked={allOnPage} onChange={togglePage} />
                  </th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email / phone</th>
                  <th className="px-4 py-3 font-medium">Gender</th>
                  <th className="px-4 py-3 font-medium">City</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6 text-[var(--color-textSecondary)]" colSpan={5}>
                      No members on this page
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="border-t border-[var(--color-border)]">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected.has(user.id)}
                          onChange={() => toggleUser(user.id)}
                        />
                      </td>
                      <td className="px-4 py-3">{user.name || '—'}</td>
                      <td className="px-4 py-3">
                        {user.email || user.phone || '—'}
                      </td>
                      <td className="px-4 py-3">{user.gender || '—'}</td>
                      <td className="px-4 py-3">{user.city || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {paging ? (
              <Pagination
                page={paging.page}
                pages={paging.pages}
                total={paging.total}
                limit={paging.limit}
                onPageChange={setPage}
                onLimitChange={(n) => {
                  setLimit(n);
                  setPage(1);
                }}
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AdminNotifications;
