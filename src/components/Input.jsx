const Input = ({ label, id, error, className = '', ...rest }) => (
  <label className="flex w-full flex-col gap-2" htmlFor={id}>
    {label ? (
      <span className="text-sm font-medium text-[var(--color-textSecondary)]">{label}</span>
    ) : null}
    <input
      id={id}
      className={`min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[var(--color-textPrimary)] outline-none transition focus:border-[var(--color-focusRing)] focus:ring-2 focus:ring-[var(--color-focusRing)]/30 ${className}`}
      {...rest}
    />
    {error ? <span className="text-sm text-[var(--color-danger)]">{error}</span> : null}
  </label>
);

export default Input;
