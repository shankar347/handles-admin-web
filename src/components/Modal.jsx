import Button from './Button';

const Modal = ({ open, title, children, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4">
      <div className="w-full max-w-lg rounded-[var(--radius-card)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-md)]">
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
