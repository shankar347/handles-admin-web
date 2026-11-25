import Card from './Card';

const StatCard = ({ label, value, hint }) => (
  <Card>
    <p className="text-sm text-[var(--color-textSecondary)]">{label}</p>
    <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-textPrimary)]">
      {value}
    </p>
    {hint ? <p className="mt-2 text-xs text-[var(--color-textSecondary)]">{hint}</p> : null}
  </Card>
);

export default StatCard;
