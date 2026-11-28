import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';
import { timeAgo } from '../utils';

// Recursive component -> renders nested replies
export default function CommentItem({ comment, postId, onChange, depth = 0 }) {
  const { user } = useAuth();
  const toast = useToast();
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState('');

  const canDelete = user && (user.id === comment.author?._id || user.role === 'admin');

  const sendReply = async (e) => {
    e.preventDefault();
    try {
      await api(`/posts/${postId}/comments`, { method: 'POST', body: { text, parent: comment._id } });
      setText(''); setReplying(false); onChange();
    } catch (err) { toast(err.message, 'error'); }
  };

  const remove = async () => {
    if (!confirm('Delete this comment and its replies?')) return;
    try {
      await api(`/comments/${comment._id}`, { method: 'DELETE' });
      toast('Comment deleted', 'success');
      onChange();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className={`comment ${depth > 0 ? 'reply' : ''}`}>
      <Avatar name={comment.author?.name} size={32} />
      <div className="comment-main">
        <div className="comment-head">
          <Link to={`/users/${comment.author?._id}`}><b>{comment.author?.name}</b></Link>
          <small className="muted">{timeAgo(comment.createdAt)}</small>
        </div>
        <p>{comment.text}</p>
        <div className="comment-actions">
          {user && <button className="link" onClick={() => setReplying(!replying)}>Reply</button>}
          {canDelete && <button className="link danger" onClick={remove}>Delete</button>}
        </div>

        {replying && (
          <form onSubmit={sendReply} className="inline">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a reply…" required autoFocus />
            <button className="btn btn-sm">Send</button>
          </form>
        )}

        {comment.replies?.map((r) => (
          <CommentItem key={r._id} comment={r} postId={postId} onChange={onChange} depth={depth + 1} />
        ))}
      </div>
    </div>
  );
}
