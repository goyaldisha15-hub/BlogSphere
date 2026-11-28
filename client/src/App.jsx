import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import EmptyState from './components/EmptyState';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PostDetail from './pages/PostDetail';
import PostEditor from './pages/PostEditor';
import Dashboard from './pages/Dashboard';
import Feed from './pages/Feed';
import Bookmarks from './pages/Bookmarks';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import Admin from './pages/Admin';

export default function App() {
  const writers = ['author', 'admin'];
  const location = useLocation();

  return (
    <div className="app">
      <Navbar />
      <main className="container">
        {/* keyed by path -> soft fade-in on every page change */}
        <div key={location.pathname} className="page">
          <Routes>
            {/* public */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/posts/:id" element={<PostDetail />} />
            <Route path="/users/:id" element={<Profile />} />

            {/* protected (any logged-in user) */}
            <Route path="/feed" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
            <Route path="/bookmarks" element={<ProtectedRoute><Bookmarks /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

            {/* role-based: author / admin */}
            <Route path="/dashboard" element={<ProtectedRoute roles={writers}><Dashboard /></ProtectedRoute>} />
            <Route path="/posts/new" element={<ProtectedRoute roles={writers}><PostEditor /></ProtectedRoute>} />
            <Route path="/posts/:id/edit" element={<ProtectedRoute roles={writers}><PostEditor /></ProtectedRoute>} />

            {/* role-based: admin only */}
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Admin /></ProtectedRoute>} />

            <Route path="*" element={
              <EmptyState icon="compass" title="404 – page not found" text="The page you’re looking for doesn’t exist.">
                <Link to="/" className="btn">Go home</Link>
              </EmptyState>} />
          </Routes>
        </div>
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
}
