import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { gradientFor, timeAgo } from '../utils';

// Large card used for the newest post on the home page
export default function FeaturedCard({ post }) {
  return (
    <article className="featured">
      <Link to={`/posts/${post._id}`} className="featured-cover"
        style={!post.coverImage ? { background: gradientFor(post.title) } : undefined}>
        {post.coverImage && <img src={post.coverImage} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
        {!post.coverImage && <span className="featured-initial">{post.title.charAt(0)}</span>}
        <span className="featured-label">⭐ Featured</span>
      </Link>

      <div className="featured-body">
        <div className="post-tags">
          {post.tags?.slice(0, 3).map((t) => <Link key={t} to={`/?tag=${t}`} className="chip">#{t}</Link>)}
        </div>
        <h2><Link to={`/posts/${post._id}`}>{post.title}</Link></h2>
        <p className="excerpt">{post.excerpt}{post.excerpt?.length >= 220 && '…'}</p>
        <div className="featured-foot">
          {post.author?.name && (
            <Link to={`/users/${post.author._id}`} className="author-mini">
              <Avatar name={post.author.name} size={32} /> {post.author.name}
            </Link>
          )}
          <span className="muted">{timeAgo(post.createdAt)} · {post.readingTime} min read</span>
        </div>
        <div>
          <Link to={`/posts/${post._id}`} className="btn btn-sm">Read story →</Link>
        </div>
      </div>
    </article>
  );
}
