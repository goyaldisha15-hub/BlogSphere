import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import FeaturedCard from '../components/FeaturedCard';
import { CardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

const FEATURES = [
  ['✍️', 'Write beautifully', 'A distraction-free editor with live preview, tags and cover images.'],
  ['🤝', 'Build an audience', 'Follow authors, get a personalised feed and grow your readers.'],
  ['🔔', 'Stay in the loop', 'Real-time notifications the moment someone likes or comments.']
];

export default function Home() {
  const { user } = useAuth();
  const writer = user && ['author', 'admin'].includes(user.role);
  const [params, setParams] = useSearchParams();   // filters live in the URL -> shareable links
  const q = params.get('q') || '';
  const tag = params.get('tag') || '';
  const sort = params.get('sort') || 'latest';
  const page = parseInt(params.get('page') || '1', 10);

  const [search, setSearch] = useState(q);          // controlled input
  const [data, setData] = useState(null);
  const [trending, setTrending] = useState([]);
  const [tags, setTags] = useState([]);
  const [error, setError] = useState('');

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };

  useEffect(() => { setSearch(q); }, [q]);

  useEffect(() => {
    setData(null); setError('');
    const p = new URLSearchParams({ page, sort });
    if (q) p.set('q', q);
    if (tag) p.set('tag', tag);
    api(`/posts?${p}`).then(setData).catch((e) => setError(e.message));
  }, [q, tag, sort, page]);

  useEffect(() => {
    api('/posts/trending').then((d) => setTrending(d.posts)).catch(() => {});
    api('/posts/tags').then((d) => setTags(d.tags)).catch(() => {});
  }, []);

  const submit = (e) => { e.preventDefault(); update({ q: search.trim() }); };

  const posts = data?.posts || [];
  const showFeatured = data && page === 1 && !q && !tag && sort === 'latest' && posts.length > 1;
  const featured = showFeatured ? posts[0] : null;
  const rest = showFeatured ? posts.slice(1) : posts;

  return (
    <>
      {!user && (
        <>
          <section className="hero">
            <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
            <span className="float-chip c1">#react</span>
            <span className="float-chip c2">#mern</span>
            <span className="float-chip c3">#design</span>
            <span className="float-chip c4">#career</span>
            <span className="hero-badge">✨ A home for curious writers</span>
            <h1>Where ideas find their readers</h1>
            <p>Write stories, follow your favourite authors and join the conversation — all in one beautiful place.</p>
            <div className="hero-cta">
              <Link to="/register" className="btn btn-light">Start writing — it’s free</Link>
              <a href="#posts" className="btn btn-glass">Explore posts ↓</a>
            </div>
          </section>

          <section className="features">
            {FEATURES.map(([icon, title, text]) => (
              <div key={title} className="feature">
                <span className="feature-icon">{icon}</span>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </div>
            ))}
          </section>
        </>
      )}

      <div className="layout" id="posts">
        <section>
          <div className="section-head">
            <h2>{q ? `Results for “${q}”` : tag ? `#${tag}` : 'Latest stories'}</h2>
            {data && <span className="muted">{data.total} post{data.total !== 1 && 's'}</span>}
          </div>

          <div className="toolbar">
            <form onSubmit={submit} className="search">
              <span className="search-icon">🔍</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts…" />
            </form>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
              <option value="latest">Latest</option>
              <option value="popular">Most liked</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>

          <div className="chips">
            <button className={`chip ${!tag ? 'active' : ''}`} onClick={() => update({ tag: '' })}>All</button>
            {tags.map((t) => (
              <button key={t._id} className={`chip ${tag === t._id ? 'active' : ''}`}
                onClick={() => update({ tag: tag === t._id ? '' : t._id })}>
                #{t._id} <small>{t.count}</small>
              </button>
            ))}
          </div>

          {(q || tag) && (
            <p className="muted">
              <button className="link" onClick={() => setParams({})}>✕ Clear filters</button>
            </p>
          )}

          {error && <p className="alert">{error}</p>}
          {featured && <FeaturedCard post={featured} />}
          <div className="cards">
            {!data && !error && <CardSkeleton count={4} />}
            {rest.map((p) => <PostCard key={p._id} post={p} />)}
          </div>
          {data && posts.length === 0 && (
            <EmptyState icon="🔎" title="No posts found" text="Try a different search or clear the filters." />
          )}
          {data && <Pagination page={data.page} pages={data.pages}
            onChange={(n) => { update({ page: n > 1 ? String(n) : '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
        </section>

        <aside>
          <div className="card side-card">
            <h3>🔥 Trending now</h3>
            {trending.length === 0 && <p className="muted">Nothing yet.</p>}
            <ol className="trend-list">
              {trending.map((p, i) => (
                <li key={p._id}>
                  <span className="rank">{i + 1}</span>
                  <div>
                    <Link to={`/posts/${p._id}`}>{p.title}</Link>
                    <small className="muted">{p.author?.name} · ❤ {p.likesCount} · 💬 {p.commentsCount}</small>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {(!user || writer) && (
            <div className="card cta-card">
              <h3>{writer ? 'Got a story to tell?' : 'Share your story'}</h3>
              <p>{writer ? 'Your readers are waiting. Start a new post now.' : 'Create a free account and publish your first post today.'}</p>
              <Link to={writer ? '/posts/new' : '/register'} className="btn btn-light btn-sm">
                {writer ? '✏️ Write a post' : 'Get started'}
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
