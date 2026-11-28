import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span><b>BlogSphere</b> · © {new Date().getFullYear()}</span>
        <nav>
          <Link to="/">Explore</Link>
          <Link to="/?sort=popular">Popular</Link>
          <Link to="/login">Log in</Link>
          <Link to="/register">Sign up</Link>
        </nav>
      </div>
      <div className="footer-credit">Built by Disha Goyal 🫶</div>
    </footer>
  );
}
