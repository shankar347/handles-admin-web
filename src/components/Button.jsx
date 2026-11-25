const variants = {
  primary:
    'bg-[var(--color-primary)] text-[var(--color-textOnPrimary,#F9FEFF)] hover:opacity-90',
  secondary:
    'bg-transparent text-[var(--color-primary)] border border-[var(--color-borderStrong,#00ABBB)]',
  ghost: 'bg-transparent text-[var(--color-textSecondary)] hover:bg-[var(--color-surfaceMuted)]',
};

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  className = '',
  disabled = false,
  ...rest
}) => (
  <button
    type={type}
    disabled={disabled}
    className={`inline-flex min-h-11 items-center justify-center rounded-[var(--radius-button)] px-4 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    {...rest}
  >
    {children}
  </button>
);

export default Button;
