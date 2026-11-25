import Card from './Card';

const ChartContainer = ({ title, children }) => (
  <Card>
    <h3 className="mb-4 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--color-textPrimary)]">
      {title}
    </h3>
    <div className="min-h-48">{children}</div>
  </Card>
);

export default ChartContainer;
