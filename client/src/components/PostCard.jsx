import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import Icon from './Icon';
import { tileBg, timeAgo } from '../utils';

export default function PostCard({ post }) {
  return (
    <article className="post-card">
      <Link to={`/posts/${post._id}`} className="cover">
        {post.coverImage
          ? <img src={post.coverImage} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          : null}
        <div className="cover-fallback" style={{ background: tileBg(post.title) }}>{post.title.charAt(0)}</div>
        {post.status === 'draft' && <span className="tag-draft">Draft</span>}
      </Link>

      <div className="post-body">
        <div className="post-meta">
          {post.tags?.[0] && <Link to={`/?tag=${post.tags[0]}`} className="tag-link">#{post.tags[0]}</Link>}
          <span className="muted"><Icon name="clock" size={13} /> {post.readingTime} min read</span>
        </div>
        <h3><Link to={`/posts/${post._id}`}>{post.title}</Link></h3>
        <p className="excerpt">{post.excerpt}{post.excerpt?.length >= 220 && '…'}</p>

        <div className="post-foot">
          {post.author?.name
            ? <Link to={`/users/${post.author._id}`} className="author-mini"><Avatar name={post.author.name} size={22} /> {post.author.name}</Link>
            : <span />}
          <span className="muted">{timeAgo(post.createdAt)}</span>
        </div>

        <div className="post-stats">
          <span><Icon name="heart" size={14} /> {post.likesCount}</span>
          <span><Icon name="message" size={14} /> {post.commentsCount}</span>
          <span><Icon name="eye" size={14} /> {post.views}</span>
        </div>
      </div>
    </article>
  );
}
