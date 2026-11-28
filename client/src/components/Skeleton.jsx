export function CardSkeleton({ count = 3 }) {
  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="card skeleton-card">
      <div className="skeleton" style={{ height: 140, marginBottom: 14 }} />
      <div className="skeleton" style={{ height: 18, width: '70%', marginBottom: 10 }} />
      <div className="skeleton" style={{ height: 12, width: '40%', marginBottom: 14 }} />
      <div className="skeleton" style={{ height: 12, marginBottom: 6 }} />
      <div className="skeleton" style={{ height: 12, width: '85%' }} />
    </div>
  ));
}

export function Spinner() {
  return <div className="center"><div className="spinner" /></div>;
}
