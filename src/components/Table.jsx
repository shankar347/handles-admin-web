const Table = ({ columns = [], rows = [] }) => (
  <div className="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--color-border)]">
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
);

export default Table;
