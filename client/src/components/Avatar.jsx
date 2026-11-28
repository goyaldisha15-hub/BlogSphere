// muted, flat avatar: hue comes from the name, saturation stays low
export default function Avatar({ name = '?', size = 36 }) {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4, background: `hsl(${h} 32% 36%)` }}>
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
