/**
 * DataTable dung chung cho danh sach phong, cuoc hop, nguoi dung, diem danh.
 */
export default function DataTable({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyMessage = 'Chưa có dữ liệu hiển thị.',
}) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="table-empty">
                Đang tải dữ liệu...
              </td>
            </tr>
          ) : !rows || rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table-empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr key={rowKey ? row[rowKey] : idx}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row, idx) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
