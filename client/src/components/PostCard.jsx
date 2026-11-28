import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { gradientFor, timeAgo } from '../utils';

export default function PostCard({ post }) {
  return (
    <article className="card post-card">
      <Link to={`/posts/${post._id}`} className="cover">
        {post.coverImage
          ? <img src={post.coverImage} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          : <div className="cover-fallback" style={{ background: gradientFor(post.title) }}>{post.title.charAt(0)}</div>}
        <div className="cover-shade" />
        {post.tags?.[0] && <span className="cover-chip">#{post.tags[0]}</span>}
        <span className="cover-time">⏱ {post.readingTime} min</span>
        {post.status === 'draft' && <span className="badge-draft">Draft</span>}
      </Link>

      <div className="post-body">
        <h3><Link to={`/posts/${post._id}`}>{post.title}</Link></h3>
        <p className="excerpt">{post.excerpt}{post.excerpt?.length >= 220 && '…'}</p>

        <div className="post-foot">
          {post.author?.name
            ? (
              <Link to={`/users/${post.author._id}`} className="author-mini">
                <Avatar name={post.author.name} size={26} /> {post.author.name}
              </Link>
            ) : <span />}
          <span className="muted">{timeAgo(post.createdAt)}</span>
        </div>

        <div className="post-stats">
          <span>❤ {post.likesCount}</span>
          <span>💬 {post.commentsCount}</span>
          <span>👁 {post.views}</span>
        </div>
      </div>
    </article>
  );
}
