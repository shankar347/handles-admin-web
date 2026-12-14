import Button from './Button';

const Modal = ({ open, title, children, onClose, size = 'md' }) => {
  if (!open) return null;
  const width =
    size === 'xl' ? 'max-w-4xl' : size === 'lg' ? 'max-w-2xl' : 'max-w-lg';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4">
      <div
        className={`max-h-[90vh] w-full ${width} overflow-y-auto rounded-[var(--radius-card)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-md)]`}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--color-textPrimary)]">
            {title}
          </h2>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
