import { useState } from 'react';
import { api, saveTokens } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';

export default function Settings() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState({ name: user.name, bio: user.bio || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api('/auth/me', { method: 'PUT', body: profile });
      setUser(d.user);
      toast('Profile updated', 'success');
    } catch (err) { toast(err.message, 'error'); }
    finally { setBusy(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    try {
      const d = await api('/auth/password', { method: 'PUT', body: pw });
      saveTokens({ accessToken: d.accessToken, refreshToken: d.refreshToken });
      setPw({ currentPassword: '', newPassword: '' });
      toast('Password changed', 'success');
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="narrow">
      <div className="page-head"><h2>Settings</h2></div>

      <form onSubmit={saveProfile} className="panel editor">
        <div className="byline"><Avatar name={profile.name} size={48} /><div><b>{user.email}</b><small className="muted">Role: {user.role}</small></div></div>
        <label>Name<input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required /></label>
        <label>Bio<textarea rows={3} maxLength={300} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Tell readers about yourself" />
          <small className="muted">{profile.bio.length}/300</small>
        </label>
        <div className="editor-actions"><button className="btn btn-sm" disabled={busy}>Save profile</button></div>
      </form>

      <form onSubmit={savePassword} className="panel editor">
        <h3>Change password</h3>
        <label>Current password<input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></label>
        <label>New password<input type="password" minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></label>
        <div className="editor-actions"><button className="btn btn-outline btn-sm">Update password</button></div>
      </form>
    </div>
  );
}
