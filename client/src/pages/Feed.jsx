import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import PostCard from '../components/PostCard';
import { CardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function Feed() {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/posts/feed').then((d) => setPosts(d.posts)).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <div className="page-head"><h2>Your feed</h2></div>
      {error && <p className="alert">{error}</p>}
      <div className="cards">
        {!posts && !error && <CardSkeleton count={3} />}
        {posts?.map((p) => <PostCard key={p._id} post={p} />)}
      </div>
      {posts && posts.length === 0 && (
        <EmptyState icon="compass" title="Your feed is empty" text="Follow some authors to see their latest posts here.">
          <Link to="/" className="btn btn-sm">Discover authors</Link>
        </EmptyState>
      )}
    </div>
  );
}
