import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { Spinner } from '../components/Skeleton';
import { formatDate } from '../utils';

export default function Dashboard() {
  const toast = useToast();
  const [posts, setPosts] = useState(null);
  const [stats, setStats] = useState(null);
  const [tags, setTags] = useState([]);

  const load = () =>
    Promise.all([api('/posts/mine'), api('/posts/stats/me')])
      .then(([p, s]) => { setPosts(p.posts); setStats(s.stats); setTags(s.topTags); })
      .catch((e) => toast(e.message, 'error'));

  useEffect(() => { load(); }, []);

  const togglePublish = async (p) => {
    const status = p.status === 'published' ? 'draft' : 'published';
    try {
      await api(`/posts/${p._id}`, { method: 'PUT', body: { status } });
      toast(status === 'published' ? 'Post published' : 'Moved back to drafts', 'success');
      load();
    } catch (e) { toast(e.message, 'error'); }
  };

  const remove = async (p) => {
    if (!confirm(`Delete “${p.title}”?`)) return;
    try {
      await api(`/posts/${p._id}`, { method: 'DELETE' });
      toast('Post deleted', 'success');
      load();
    } catch (e) { toast(e.message, 'error'); }
  };

  if (!posts || !stats) return <Spinner />;
  const maxTag = Math.max(1, ...tags.map((t) => t.count));

  return (
    <div>
      <div className="page-head">
        <h2>Dashboard</h2>
        <Link to="/posts/new" className="btn btn-sm"><Icon name="plus" size={15} /> New post</Link>
      </div>

      <div className="stats">
        {[['file', stats.totalPosts, 'Posts'], ['check', stats.published, 'Published'], ['pen', stats.drafts, 'Drafts'],
          ['heart', stats.totalLikes, 'Likes'], ['eye', stats.totalViews, 'Views']].map(([icon, n, label]) => (
          <div key={label} className="stat">
            <span className="stat-label"><Icon name={icon} size={15} /> {label}</span>
            <b>{n}</b>
          </div>
        ))}
      </div>

      {tags.length > 0 && (
        <div className="panel">
          <h3>Top tags</h3>
          {tags.map((t) => (
            <div key={t._id} className="bar-row">
              <span>#{t._id}</span>
              <div className="bar"><div style={{ width: `${(t.count / maxTag) * 100}%` }} /></div>
              <b>{t.count}</b>
            </div>
          ))}
        </div>
      )}

      <h3>Your posts</h3>
      {posts.length === 0 ? (
        <EmptyState icon="pen" title="No posts yet" text="Write your first post and share it with the world.">
          <Link to="/posts/new" className="btn btn-sm">Write a post</Link>
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Status</th><th>Likes</th><th>Comments</th><th>Views</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p._id}>
                  <td><Link to={`/posts/${p._id}`}>{p.title}</Link></td>
                  <td><span className={`status ${p.status}`}>{p.status}</span></td>
                  <td>{p.likesCount}</td><td>{p.commentsCount}</td><td>{p.views}</td>
                  <td>{formatDate(p.createdAt)}</td>
                  <td className="row-actions">
                    <Link to={`/posts/${p._id}/edit`}>Edit</Link>
                    <button className="link" onClick={() => togglePublish(p)}>{p.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                    <button className="link danger" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
