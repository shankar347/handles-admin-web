const Card = ({ children, className = '' }) => (
  <div
    className={`rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-md)] ${className}`}
  >
    {children}
  </div>
);

export default Card;
