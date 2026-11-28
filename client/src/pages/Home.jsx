import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import FeaturedCard from '../components/FeaturedCard';
import Icon from '../components/Icon';
import { CardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

const POINTS = [
  ['pen', 'Write', 'A calm editor with live preview, tags and cover images.'],
  ['user', 'Follow', 'Follow authors you like and get a personal feed.'],
  ['bell', 'Stay updated', 'Instant notifications for likes and comments.']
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
        <section className="intro">
          <h1>A quiet place for good writing.</h1>
          <p>Publish stories, follow authors you like and talk about ideas — without the noise.</p>
          <div className="intro-cta">
            <Link to="/register" className="btn">Start writing</Link>
            <a href="#posts" className="btn btn-outline">Browse stories <Icon name="arrowRight" size={15} /></a>
          </div>
          <div className="points">
            {POINTS.map(([icon, title, text]) => (
              <div key={title} className="point">
                <Icon name={icon} size={18} />
                <div><b>{title}</b><span className="muted">{text}</span></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="layout" id="posts">
        <section>
          <div className="section-head">
            <h2>{q ? `Results for “${q}”` : tag ? `#${tag}` : 'Latest stories'}</h2>
            {data && <span className="muted">{data.total} post{data.total !== 1 && 's'}</span>}
          </div>

          <div className="toolbar">
            <form onSubmit={submit} className="search">
              <Icon name="search" size={16} className="search-icon" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search stories" />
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
                {t._id}
              </button>
            ))}
          </div>

          {(q || tag) && (
            <p><button className="link" onClick={() => setParams({})}>Clear filters</button></p>
          )}

          {error && <p className="alert">{error}</p>}
          {featured && <FeaturedCard post={featured} />}
          <div className="cards">
            {!data && !error && <CardSkeleton count={4} />}
            {rest.map((p) => <PostCard key={p._id} post={p} />)}
          </div>
          {data && posts.length === 0 && (
            <EmptyState icon="search" title="No stories found" text="Try a different search or clear the filters." />
          )}
          {data && <Pagination page={data.page} pages={data.pages}
            onChange={(n) => { update({ page: n > 1 ? String(n) : '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
        </section>

        <aside>
          <div className="side-card">
            <h3><Icon name="trending" size={16} /> Trending</h3>
            {trending.length === 0 && <p className="muted">Nothing yet.</p>}
            <ol className="trend-list">
              {trending.map((p, i) => (
                <li key={p._id}>
                  <span className="rank">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <Link to={`/posts/${p._id}`}>{p.title}</Link>
                    <small className="muted">{p.author?.name} · {p.likesCount} likes</small>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {(!user || writer) && (
            <div className="side-card cta-card">
              <h3>{writer ? 'Got a story to tell?' : 'Share your story'}</h3>
              <p className="muted">{writer ? 'Start a new post and reach your readers.' : 'Create a free account and publish your first post.'}</p>
              <Link to={writer ? '/posts/new' : '/register'} className="btn btn-outline btn-sm">
                {writer ? 'Write a post' : 'Get started'}
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
