import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/AuthShell';
import Icon from '../components/Icon';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const u = await login(form.email, form.password);
      toast(`Welcome back, ${u.name}`, 'success');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue to BlogSphere."
      footer={<>New here? <Link to="/register">Create an account</Link></>}>
      <form onSubmit={handleSubmit}>
        {error && <p className="alert">{error}</p>}
        <label>Email
          <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
        </label>
        <label>Password
          <div className="pw">
            <input type={show ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="Your password" required />
            <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label="Show password">
              <Icon name={show ? 'eyeOff' : 'eye'} size={16} />
            </button>
          </div>
        </label>
        <button className="btn btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
      </form>
    </AuthShell>
  );
}
