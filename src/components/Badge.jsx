const Badge = ({ children, tone = 'primary' }) => {
  const background =
    tone === 'secondary' ? 'var(--color-secondary)' : 'var(--color-primary)';

  return (
    <span
      className="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--color-textOnPrimary)]"
      style={{ background }}
    >
      {children}
    </span>
  );
};

export default Badge;
