import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import EmptyState from '../components/EmptyState';
import { timeAgo } from '../utils';

export default function Notifications() {
  const { items, unread, markAllRead, markRead } = useNotifications();
  const navigate = useNavigate();

  const open = async (n) => { await markRead(n._id); navigate(`/posts/${n.post?._id}`); };

  return (
    <div className="narrow">
      <div className="page-head">
        <h2>Notifications {unread > 0 && <span className="badge static">{unread}</span>}</h2>
        {unread > 0 && <button className="btn btn-outline btn-sm" onClick={markAllRead}>Mark all as read</button>}
      </div>

      {items.length === 0 && (
        <EmptyState icon="bell" title="You’re all caught up" text="Likes and comments on your posts will show up here in real time." />
      )}
      <div className="notif-list">
        {items.map((n) => (
          <button key={n._id} className={`notif ${n.read ? '' : 'unread'}`} onClick={() => open(n)}>
            <Avatar name={n.sender?.name} size={36} />
            <div className="grow">
              <div><b>{n.sender?.name}</b> {n.type === 'like' ? 'liked' : 'commented on'} <span className="notif-title">{n.post?.title}</span></div>
              <small className="muted"><Icon name={n.type === 'like' ? 'heart' : 'message'} size={12} /> {timeAgo(n.createdAt)}</small>
            </div>
            {!n.read && <span className="dot" />}
          </button>
        ))}
      </div>
    </div>
  );
}
