import Pagination from './Pagination';

const Table = ({ columns = [], rows = [], pagination, onPageChange, onLimitChange }) => (
  <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)]">
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-[var(--color-surfaceMuted)] text-[var(--color-textSecondary)]">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3 font-medium">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="px-4 py-6 text-[var(--color-textSecondary)]" colSpan={columns.length}>
                No rows yet
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--color-border)]">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3 text-[var(--color-textPrimary)]">
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
    {pagination ? (
      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        limit={pagination.limit}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    ) : null}
  </div>
);

export default Table;
