import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { gradientFor, readingTime } from '../utils';

export default function PostEditor() {
  const { id } = useParams();            // present when editing
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ title: '', content: '', coverImage: '', tags: '', status: 'draft' });
  const [tab, setTab] = useState('write');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/posts/${id}`).then(({ post }) =>
      setForm({
        title: post.title, content: post.content, coverImage: post.coverImage || '',
        tags: post.tags.join(', '), status: post.status
      })
    ).catch((e) => setError(e.message));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const words = form.content.trim().split(/\s+/).filter(Boolean).length;

  const save = async (status) => {
    setError(''); setBusy(true);
    const body = {
      ...form, status,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean)
    };
    try {
      const d = id
        ? await api(`/posts/${id}`, { method: 'PUT', body })
        : await api('/posts', { method: 'POST', body });
      toast(status === 'published' ? 'Post published 🎉' : 'Draft saved', 'success');
      navigate(status === 'published' ? `/posts/${d.post._id}` : '/dashboard');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const submit = (e) => { e.preventDefault(); save(form.status); };

  return (
    <div className="narrow">
      <div className="page-head">
        <h2>{id ? 'Edit post' : 'Write a new post'}</h2>
        <div className="tabs">
          <button type="button" className={tab === 'write' ? 'active' : ''} onClick={() => setTab('write')}>Write</button>
          <button type="button" className={tab === 'preview' ? 'active' : ''} onClick={() => setTab('preview')}>Preview</button>
        </div>
      </div>
      {error && <p className="alert">{error}</p>}

      {tab === 'write' ? (
        <form onSubmit={submit} className="card editor">
          <label>Title<input name="title" value={form.title} onChange={handleChange} maxLength={150} placeholder="An interesting title…" required /></label>
          <label>Cover image URL <small className="muted">(optional)</small>
            <input name="coverImage" value={form.coverImage} onChange={handleChange} placeholder="https://…" />
          </label>
          <label>
            Content
            <textarea name="content" rows={14} value={form.content} onChange={handleChange}
              placeholder="Tell your story… (leave a blank line between paragraphs)" required />
            <small className="muted">{words} words · {readingTime(form.content)} min read</small>
          </label>
          <label>Tags <small className="muted">(comma separated)</small>
            <input name="tags" value={form.tags} onChange={handleChange} placeholder="react, mern, tips" />
          </label>
          <div className="editor-actions">
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => save('draft')}>Save as draft</button>
            <button type="button" className="btn" disabled={busy} onClick={() => save('published')}>
              {busy ? 'Saving…' : id && form.status === 'published' ? 'Update post' : 'Publish'}
            </button>
          </div>
        </form>
      ) : (
        <article className="article card">
          <h1>{form.title || 'Untitled'}</h1>
          {form.coverImage
            ? <img className="hero-img" src={form.coverImage} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            : <div className="hero-img fallback" style={{ background: gradientFor(form.title) }} />}
          <div className="content">
            {form.content.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </article>
      )}
    </div>
  );
}
