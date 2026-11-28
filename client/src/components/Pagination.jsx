export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);

  return (
    <div className="pagination">
      <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => onChange(page - 1)}>← Prev</button>
      {nums.map((n, i) => (
        <span key={n}>
          {i > 0 && n - nums[i - 1] > 1 && <span className="dots">…</span>}
          <button className={`page-num ${n === page ? 'active' : ''}`} onClick={() => onChange(n)}>{n}</button>
        </span>
      ))}
      <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => onChange(page + 1)}>Next →</button>
    </div>
  );
}
