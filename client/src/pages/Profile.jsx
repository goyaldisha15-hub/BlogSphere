import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import EmptyState from '../components/EmptyState';
import { Spinner } from '../components/Skeleton';
import { formatDate } from '../utils';

export default function Profile() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = () => api(`/users/${id}`).then(setData).catch((e) => setError(e.message));
  useEffect(() => { setData(null); load(); }, [id, user]);

  const toggleFollow = async () => {
    try { await api(`/users/${id}/follow`, { method: 'POST' }); load(); }
    catch (e) { toast(e.message, 'error'); }
  };

  if (error) return <EmptyState icon="😕" title={error} />;
  if (!data) return <Spinner />;

  const isMe = user?.id === id;
  return (
    <div>
      <div className="card profile-head">
        <Avatar name={data.user.name} size={96} />
        <div className="grow">
          <h2>{data.user.name} <span className={`role role-${data.user.role}`}>{data.user.role}</span></h2>
          <p className="muted">{data.user.bio || 'No bio yet.'}</p>
          <div className="profile-stats">
            <span><b>{data.posts.length}</b> posts</span>
            <span><b>{data.followers}</b> followers</span>
            <span><b>{data.following}</b> following</span>
            <span className="muted">Joined {formatDate(data.user.createdAt)}</span>
          </div>
        </div>
        {user && !isMe && (
          <button className={`btn ${data.isFollowing ? 'btn-outline' : ''}`} onClick={toggleFollow}>
            {data.isFollowing ? 'Following ✓' : '+ Follow'}
          </button>
        )}
        {isMe && <Link to="/settings" className="btn btn-outline">Edit profile</Link>}
      </div>

      <h3>Posts</h3>
      {data.posts.length === 0
        ? <EmptyState icon="📝" title="No published posts yet" />
        : <div className="cards">
            {data.posts.map((p) => <PostCard key={p._id} post={{ ...p, author: { _id: id, name: data.user.name } }} />)}
          </div>}
    </div>
  );
}
