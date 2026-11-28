import { useEffect, useState } from 'react';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { Spinner } from '../components/Skeleton';
import { formatDate } from '../utils';

export default function Admin() {
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    Promise.all([api('/admin/users'), api('/admin/stats')])
      .then(([u, s]) => { setUsers(u.users); setStats(s); })
      .catch((e) => toast(e.message, 'error'));
  }, [toast]);

  const changeRole = async (id, role) => {
    try {
      const d = await api(`/admin/users/${id}/role`, { method: 'PATCH', body: { role } });
      setUsers(users.map((u) => (u._id === id ? { ...u, role: d.user.role } : u)));
      toast('Role updated', 'success');
    } catch (e) { toast(e.message, 'error'); }
  };

  if (!users || !stats) return <Spinner />;

  const shown = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(filter.toLowerCase()));
  const maxDay = Math.max(1, ...stats.postsPerDay.map((d) => d.count));

  return (
    <div>
      <div className="page-head"><h2>🛡 Admin panel</h2></div>

      <div className="stats">
        {[['👥', stats.totals.users, 'Users'], ['📝', stats.totals.posts, 'Posts'], ['💬', stats.totals.comments, 'Comments']].map(([icon, n, l]) => (
          <div key={l} className="card stat"><span className="stat-icon">{icon}</span><b>{n}</b><small>{l}</small></div>
        ))}
        {stats.usersByRole.map((r) => (
          <div key={r._id} className="card stat"><span className="stat-icon">🎭</span><b>{r.count}</b><small>{r._id}s</small></div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Posts in the last 7 days</h3>
          <div className="chart">
            {stats.postsPerDay.map((d) => (
              <div key={d.date} className="chart-col">
                <span className="chart-val">{d.count}</span>
                <div className="chart-bar" style={{ height: `${(d.count / maxDay) * 100}%` }} />
                <small>{new Date(d.date).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' })}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>🏆 Top authors</h3>
          {stats.topAuthors.length === 0 && <p className="muted">No published posts yet.</p>}
          {stats.topAuthors.map((a, i) => (
            <div key={a.name + i} className="top-author">
              <span className="rank">{i + 1}</span><Avatar name={a.name} size={30} />
              <div className="grow"><b>{a.name}</b><small className="muted">{a.posts} posts · ❤ {a.likes}</small></div>
            </div>
          ))}
        </div>
      </div>

      <div className="page-head">
        <h3>Users ({shown.length})</h3>
        <input className="filter" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter by name or email…" />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>User</th><th>Email</th><th>Joined</th><th>Role</th></tr></thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u._id}>
                <td><span className="user-cell"><Avatar name={u.name} size={28} /> {u.name}</span></td>
                <td>{u.email}</td><td>{formatDate(u.createdAt)}</td>
                <td>
                  <select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)}>
                    <option>reader</option><option>author</option><option>admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
