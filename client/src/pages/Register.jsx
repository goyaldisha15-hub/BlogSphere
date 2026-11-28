import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/AuthShell';
import Icon from '../components/Icon';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'reader' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // simple password strength meter (0-4)
  const strength = [/.{6,}/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(form.password)).length;
  const strengthLabel = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][strength];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setBusy(true);
    try {
      await register(form);
      toast('Account created. Welcome to BlogSphere!', 'success');
      navigate('/');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute."
      footer={<>Already registered? <Link to="/login">Log in</Link></>}>
      <form onSubmit={handleSubmit}>
        {error && <p className="alert">{error}</p>}
        <label>Name<input name="name" value={form.name} onChange={handleChange} required /></label>
        <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
        <label>Password
          <div className="pw">
            <input type={show ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" required />
            <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label="Show password">
              <Icon name={show ? 'eyeOff' : 'eye'} size={16} />
            </button>
          </div>
          {form.password && (
            <div className="meter">
              <div className="meter-bar"><div className={`s${strength}`} style={{ width: `${(strength / 4) * 100}%` }} /></div>
              <small className="muted">{strengthLabel}</small>
            </div>
          )}
        </label>

        <div className="role-pick">
          {[['reader', 'Reader', 'Read, like, comment and follow'], ['author', 'Author', 'Everything, plus write posts']].map(([v, title, desc]) => (
            <label key={v} className={`role-option ${form.role === v ? 'selected' : ''}`}>
              <input type="radio" name="role" value={v} checked={form.role === v} onChange={handleChange} />
              <b>{title}</b>
              <small>{desc}</small>
            </label>
          ))}
        </div>

        <button className="btn btn-block" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
