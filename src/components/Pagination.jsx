const Pagination = ({
  page = 1,
  pages = 1,
  total = 0,
  limit = 20,
  onPageChange,
  onLimitChange,
}) => {
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-textSecondary)]">
      <p>
        {total ? `Showing ${from}–${to} of ${total}` : 'No rows'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {onLimitChange ? (
          <label className="flex items-center gap-2">
            <span>Per page</span>
            <select
              className="min-h-9 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-background)] px-2 text-[var(--color-textPrimary)]"
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <button
          type="button"
          className="min-h-9 rounded-[var(--radius-button)] border border-[var(--color-border)] px-3 disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPageChange?.(page - 1)}
        >
          Prev
        </button>
        <span className="min-w-[5.5rem] text-center text-[var(--color-textPrimary)]">
          Page {page} of {pages}
        </span>
        <button
          type="button"
          className="min-h-9 rounded-[var(--radius-button)] border border-[var(--color-border)] px-3 disabled:opacity-40"
          disabled={page >= pages}
          onClick={() => onPageChange?.(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
