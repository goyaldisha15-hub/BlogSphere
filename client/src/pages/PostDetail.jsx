import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CommentItem from '../components/CommentItem';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import PostCard from '../components/PostCard';
import EmptyState from '../components/EmptyState';
import { Spinner } from '../components/Skeleton';
import { formatDate, readingTime, tileBg } from '../utils';

const countAll = (list) => list.reduce((n, c) => n + 1 + countAll(c.replies || []), 0);

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [meta, setMeta] = useState(null);
  const [comments, setComments] = useState([]);
  const [related, setRelated] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const loadComments = useCallback(
    () => api(`/posts/${id}/comments`).then((d) => setComments(d.comments)), [id]);

  useEffect(() => {
    setPost(null); setError('');
    api(`/posts/${id}`).then((d) => { setPost(d.post); setMeta(d.meta); }).catch((e) => setError(e.message));
    api(`/posts/${id}/related`).then((d) => setRelated(d.posts)).catch(() => {});
    loadComments().catch(() => {});
    window.scrollTo({ top: 0 });
  }, [id, loadComments]);

  // reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (error) return <EmptyState icon="alert" title={error} text="This post may have been removed or isn’t published yet." />;
  if (!post) return <Spinner />;

  const liked = user && post.likes?.includes(user.id);
  const isAuthor = user && user.id === post.author._id;
  const canEdit = user && (isAuthor || user.role === 'admin');
  const commentCount = countAll(comments);

  const requireLogin = () => { toast('Please log in first', 'error'); navigate('/login'); };

  const toggleLike = async () => {
    if (!user) return requireLogin();
    try {
      const d = await api(`/posts/${id}/like`, { method: 'POST' });
      setPost({ ...post, likes: d.liked ? [...post.likes, user.id] : post.likes.filter((l) => l !== user.id) });
    } catch (e) { toast(e.message, 'error'); }
  };

  const toggleBookmark = async () => {
    if (!user) return requireLogin();
    try {
      const d = await api(`/posts/${id}/bookmark`, { method: 'POST' });
      setMeta({ ...meta, isBookmarked: d.bookmarked });
      toast(d.bookmarked ? 'Saved to your bookmarks' : 'Removed from bookmarks', 'success');
    } catch (e) { toast(e.message, 'error'); }
  };

  const toggleFollow = async () => {
    if (!user) return requireLogin();
    try {
      const d = await api(`/users/${post.author._id}/follow`, { method: 'POST' });
      setMeta({ ...meta, isFollowing: d.following, followers: meta.followers + (d.following ? 1 : -1) });
    } catch (e) { toast(e.message, 'error'); }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast('Link copied to clipboard', 'success');
    } catch { toast('Could not copy the link', 'error'); }
  };

  const addComment = async (e) => {
    e.preventDefault();
    try {
      await api(`/posts/${id}/comments`, { method: 'POST', body: { text } });
      setText(''); loadComments();
    } catch (err) { toast(err.message, 'error'); }
  };

  const remove = async () => {
    if (!confirm('Delete this post permanently?')) return;
    try {
      await api(`/posts/${id}`, { method: 'DELETE' });
      toast('Post deleted', 'success');
      navigate('/dashboard');
    } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <>
      <div className="progress" style={{ width: `${progress}%` }} />
      <div className="narrow">
        <article className="article">
          <div className="post-tags">
            {post.tags?.map((t) => <Link key={t} to={`/?tag=${t}`} className="chip">{t}</Link>)}
            {post.status === 'draft' && <span className="tag-draft static">Draft</span>}
          </div>
          <h1>{post.title}</h1>

          <div className="byline">
            <Avatar name={post.author.name} size={42} />
            <div className="grow">
              <Link to={`/users/${post.author._id}`}><b>{post.author.name}</b></Link>
              <small className="muted">{formatDate(post.createdAt)} · {readingTime(post.content)} min read · {post.views} views</small>
            </div>
            {canEdit && (
              <div className="owner-tools">
                <Link to={`/posts/${id}/edit`} className="btn btn-outline btn-sm"><Icon name="pen" size={14} /> Edit</Link>
                <button className="btn btn-danger-outline btn-sm" onClick={remove} aria-label="Delete"><Icon name="trash" size={14} /></button>
              </div>
            )}
          </div>

          {post.coverImage
            ? <img className="hero-img" src={post.coverImage} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            : <div className="hero-img fallback" style={{ background: tileBg(post.title) }} />}

          <div className="content">
            {post.content.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </article>

        <div className="author-card">
          <Avatar name={post.author.name} size={56} />
          <div className="grow">
            <small className="muted">WRITTEN BY</small>
            <h3><Link to={`/users/${post.author._id}`}>{post.author.name}</Link></h3>
            <p className="muted">{post.author.bio || 'This author hasn’t added a bio yet.'}</p>
            <small className="muted">{meta.followers} follower{meta.followers !== 1 && 's'}</small>
          </div>
          {!isAuthor && (
            <button className={`btn btn-sm ${meta.isFollowing ? 'btn-outline' : ''}`} onClick={toggleFollow}>
              {meta.isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <section id="comments">
          <h3>Comments ({commentCount})</h3>
          {user ? (
            <form onSubmit={addComment} className="comment-form">
              <Avatar name={user.name} size={34} />
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment" required />
              <button className="btn btn-sm">Post</button>
            </form>
          ) : <p className="muted"><Link to="/login">Log in</Link> to join the conversation.</p>}

          {comments.length === 0 && <p className="muted">No comments yet — be the first.</p>}
          {comments.map((c) => <CommentItem key={c._id} comment={c} postId={id} onChange={loadComments} />)}
        </section>

        {related.length > 0 && (
          <section className="related">
            <h3>Keep reading</h3>
            <div className="cards">{related.map((p) => <PostCard key={p._id} post={p} />)}</div>
          </section>
        )}
      </div>

      {/* floating action bar */}
      <div className="float-bar">
        <button className={liked ? 'on' : ''} onClick={toggleLike} title="Like">
          <Icon name="heart" size={17} fill={liked ? 'currentColor' : 'none'} /> <span>{post.likes?.length || 0}</span>
        </button>
        <a href="#comments" title="Comments"><Icon name="message" size={17} /> <span>{commentCount}</span></a>
        <button className={meta.isBookmarked ? 'on' : ''} onClick={toggleBookmark} title="Save">
          <Icon name="bookmark" size={17} fill={meta.isBookmarked ? 'currentColor' : 'none'} />
        </button>
        <button onClick={share} title="Copy link"><Icon name="link" size={17} /></button>
      </div>
    </>
  );
}
