import Button from './Button';
import { useTheme } from '../context/ThemeContext';

const Header = ({ title = 'Dashboard', onLogout }) => {
  const { mode, toggleMode } = useTheme();

  return (
    <header className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-4">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-textPrimary)]">
          {title}
        </h1>
        <p className="text-sm text-[var(--color-textSecondary)]">Phase 1 admin shell</p>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={toggleMode}>
          {mode === 'dark' ? 'Light' : 'Dark'}
        </Button>
        <Button variant="secondary" onClick={onLogout}>
          Log out
        </Button>
      </div>
    </header>
  );
};

export default Header;
