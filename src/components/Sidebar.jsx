import logo from '../assets/branding/logo.jpg';

const links = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Users' },
  { id: 'onboard', label: 'Onboard member' },
  { id: 'deleted-accounts', label: 'Deleted accounts' },
  { id: 'faces', label: 'Faces' },
  { id: 'push', label: 'Notifications' },
  { id: 'moderation', label: 'Moderation' },
  { id: 'packages', label: 'Plans' },
  { id: 'package-create', label: 'Create plan' },
  { id: 'subscription-history', label: 'Plan history' },
  { id: 'purchase-transactions', label: 'Payments' },
  { id: 'subscriptions', label: 'Subscribers' },
  { id: 'settings', label: 'Settings' },
];

const Sidebar = ({ active = 'overview', onSelect }) => (
  <aside className="flex w-64 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] p-5">
    <div className="mb-8 flex items-center gap-3">
      <img src={logo} alt="Handles" className="h-10 w-10 rounded-[12px] object-cover" />
      <div>
        <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-textPrimary)]">
          Handles
        </p>
        <p className="text-xs text-[var(--color-textSecondary)]">Admin Console</p>
      </div>
    </div>
    <nav className="flex flex-col gap-2">
      {links.map((link) => (
        <button
          key={link.id}
          type="button"
          onClick={() => onSelect?.(link.id)}
          className={`rounded-[var(--radius-button)] px-3 py-2 text-left text-sm font-medium ${
            active === link.id
              ? 'bg-[var(--color-primary)] text-[var(--color-textOnPrimary)]'
              : 'text-[var(--color-textSecondary)] hover:bg-[var(--color-surfaceMuted)]'
          }`}
        >
          {link.label}
        </button>
      ))}
    </nav>
  </aside>
);

export default Sidebar;
