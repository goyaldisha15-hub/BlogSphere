import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import PostCard from '../components/PostCard';
import { CardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function Bookmarks() {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/posts/bookmarks').then((d) => setPosts(d.posts)).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <div className="page-head"><h2>Saved posts</h2></div>
      {error && <p className="alert">{error}</p>}
      <div className="cards">
        {!posts && !error && <CardSkeleton count={3} />}
        {posts?.map((p) => <PostCard key={p._id} post={p} />)}
      </div>
      {posts && posts.length === 0 && (
        <EmptyState icon="bookmark" title="Nothing saved yet" text="Tap the bookmark on any post to read it later.">
          <Link to="/" className="btn btn-sm">Browse posts</Link>
        </EmptyState>
      )}
    </div>
  );
}
