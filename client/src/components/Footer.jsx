import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <b className="footer-brand">✍️ BlogSphere</b>
          <p className="muted">A place to write, read and connect with curious people.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/">Latest posts</Link>
          <Link to="/?sort=popular">Most liked</Link>
          <Link to="/feed">My feed</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Sign up</Link>
          <Link to="/settings">Settings</Link>
        </div>
        <div>
          <h4>Built with</h4>
          <span>MongoDB · Express</span>
          <span>React · Node.js</span>
          <span>Socket.io · JWT</span>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} BlogSphere · Made with ❤ for the capstone</div>
    </footer>
  );
}
