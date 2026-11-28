import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import Icon from './Icon';
import { tileBg, timeAgo } from '../utils';

// Large horizontal card for the newest post on the home page
export default function FeaturedCard({ post }) {
  return (
    <article className="featured">
      <Link to={`/posts/${post._id}`} className="featured-cover">
        {post.coverImage && <img src={post.coverImage} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
        <div className="cover-fallback" style={{ background: tileBg(post.title) }}>{post.title.charAt(0)}</div>
      </Link>

      <div className="featured-body">
        <div className="post-meta">
          <span className="label"><Icon name="star" size={13} /> Latest</span>
          {post.tags?.[0] && <Link to={`/?tag=${post.tags[0]}`} className="tag-link">#{post.tags[0]}</Link>}
        </div>
        <h2><Link to={`/posts/${post._id}`}>{post.title}</Link></h2>
        <p className="excerpt">{post.excerpt}{post.excerpt?.length >= 220 && '…'}</p>
        <div className="post-foot">
          {post.author?.name && (
            <Link to={`/users/${post.author._id}`} className="author-mini"><Avatar name={post.author.name} size={26} /> {post.author.name}</Link>
          )}
          <span className="muted">{timeAgo(post.createdAt)} · {post.readingTime} min read</span>
        </div>
      </div>
    </article>
  );
}
