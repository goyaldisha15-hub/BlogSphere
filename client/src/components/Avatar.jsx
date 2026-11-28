const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'];

export default function Avatar({ name = '?', size = 36 }) {
  const i = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length;
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: COLORS[i] }}>
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
