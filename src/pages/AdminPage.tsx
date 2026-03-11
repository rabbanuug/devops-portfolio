import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Lock, Eye, EyeOff, Plus, Edit2, Trash2, Globe, LogOut, BookMarked, Briefcase, ChevronDown, ChevronUp, Save, X, Image, FileText } from 'lucide-react';

const API = '/api';

interface Post { id: string; title: string; slug: string; excerpt: string; tags: string[]; type: string; visibility: string; read_time: number; created_at: string; }
interface Experience { id: string; company: string; role: string; period: string; description: string; achievements: string[]; technologies: string[]; sort_order: number; }

// Simple markdown editor with live preview
function MarkdownEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [preview, setPreview] = useState(false);
  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden">
      <div className="bg-slate-800 flex items-center gap-2 px-3 py-2 border-b border-slate-700">
        <button onClick={() => setPreview(false)} className={`text-xs px-3 py-1 rounded ${!preview ? 'bg-devops-accent text-slate-900' : 'text-slate-400'}`}>Edit</button>
        <button onClick={() => setPreview(true)} className={`text-xs px-3 py-1 rounded ${preview ? 'bg-devops-accent text-slate-900' : 'text-slate-400'}`}>Preview</button>
      </div>
      {preview ? (
        <div className="p-4 prose prose-invert prose-sm max-w-none min-h-48 bg-slate-900 text-sm">
          <div dangerouslySetInnerHTML={{ __html: value.replace(/\n/g, '<br>') }} />
        </div>
      ) : (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full bg-slate-900 p-4 font-mono text-sm text-slate-200 min-h-48 focus:outline-none resize-y"
          placeholder="Write your post in Markdown…"
        />
      )}
    </div>
  );
}

// Login form
function LoginForm({ onLogin }: { onLogin: (token: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Login failed');
    localStorage.setItem('admin_token', data.token);
    onLogin(data.token);
  };

  return (
    <div className="min-h-screen bg-devops-bg flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-devops-accent/10 rounded-2xl mb-4">
            <Terminal className="text-devops-accent" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
          <p className="text-slate-400 text-sm mt-1">Portfolio management</p>
        </div>
        <form onSubmit={submit} className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 space-y-4">
          {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-300">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm transition-colors" placeholder="admin@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-300">Password</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm transition-colors pr-10" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-devops-accent text-slate-900 py-3 rounded-lg font-semibold hover:bg-devops-accent/90 transition-colors flex items-center justify-center gap-2">
            {loading ? <span className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" /> : <Lock size={16} />}
            {loading ? 'Logging in…' : 'Login'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

// Post form
function PostForm({ post, token, onSave, onCancel }: {
  post?: Post | null; token: string; onSave: () => void; onCancel: () => void;
}) {
  const [form, setForm] = useState({ title: post?.title || '', slug: post?.slug || '', excerpt: post?.excerpt || '', body: '', tags: post?.tags?.join(', ') || '', type: post?.type || 'blog', visibility: post?.visibility || 'public' });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  // Load body for editing
  useEffect(() => {
    if (post?.slug) {
      fetch(`${API}/posts/${post.slug}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => set('body', d.body || ''));
    }
  }, [post]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    fd.set('tags', JSON.stringify(form.tags.split(',').map((t: string) => t.trim()).filter(Boolean)));
    if (file) fd.append('cover_image', file);

    const url = post ? `${API}/posts/${post.id}` : `${API}/posts`;
    const method = post ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { Authorization: `Bearer ${token}` }, body: fd });
    setSaving(false);
    if (!res.ok) { const d = await res.json(); return setError(d.error || 'Save failed'); }
    onSave();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-xl font-bold">{post ? 'Edit Post' : 'New Post'}</h2>
      {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm">{error}</div>}

      <div className="grid md:grid-cols-2 gap-4">
        <div><label className="block text-xs text-slate-400 mb-1">Title *</label><input value={form.title} onChange={e => { set('title', e.target.value); if (!post) set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')); }} required className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm" /></div>
        <div><label className="block text-xs text-slate-400 mb-1">Slug *</label><input value={form.slug} onChange={e => set('slug', e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm font-mono" /></div>
      </div>

      <div><label className="block text-xs text-slate-400 mb-1">Excerpt</label><textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)} rows={2} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm resize-none" /></div>

      <div><label className="block text-xs text-slate-400 mb-1">Body (Markdown) *</label><MarkdownEditor value={form.body} onChange={v => set('body', v)} /></div>

      <div className="grid md:grid-cols-3 gap-4">
        <div><label className="block text-xs text-slate-400 mb-1">Tags (comma-separated)</label><input value={form.tags} onChange={e => set('tags', e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm" placeholder="Docker, Kubernetes" /></div>
        <div><label className="block text-xs text-slate-400 mb-1">Type</label><select value={form.type} onChange={e => set('type', e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm"><option value="blog">Blog</option><option value="runbook">Runbook</option></select></div>
        <div><label className="block text-xs text-slate-400 mb-1">Visibility</label><select value={form.visibility} onChange={e => set('visibility', e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm"><option value="public">Public</option><option value="private">Private (hidden)</option></select></div>
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Cover Image (max 5MB, JPG/PNG/WebP)</label>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" />
        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm hover:border-devops-accent/50 transition-colors">
          <Image size={14} />{file ? file.name : 'Choose image…'}
        </button>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-devops-accent text-slate-900 rounded-lg font-semibold hover:bg-devops-accent/90 transition-colors text-sm">
          <Save size={14} />{saving ? 'Saving…' : 'Save Post'}
        </button>
        <button type="button" onClick={onCancel} className="flex items-center gap-2 px-5 py-2.5 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors text-sm">
          <X size={14} />Cancel
        </button>
      </div>
    </form>
  );
}

// Main Admin component
export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || '');
  const [tab, setTab] = useState<'posts' | 'runbooks' | 'experience'>('posts');
  const [posts, setPosts] = useState<Post[]>([]);
  const [runbooks, setRunbooks] = useState<Post[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [editing, setEditing] = useState<Post | null | 'new'>(null);
  const [expandedExp, setExpandedExp] = useState<string | null>(null);
  const navigate = useNavigate();

  const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const loadPosts = async () => {
    const [bp, rp] = await Promise.all([
      fetch(`${API}/posts/all?type=blog`, { headers: authHeaders }).then(r => r.json()),
      fetch(`${API}/posts/all?type=runbook`, { headers: authHeaders }).then(r => r.json()),
    ]);
    setPosts(Array.isArray(bp) ? bp : []);
    setRunbooks(Array.isArray(rp) ? rp : []);
  };

  const loadExperience = () =>
    fetch(`${API}/experience`, { headers: authHeaders }).then(r => r.json()).then(d => setExperience(Array.isArray(d) ? d : []));

  useEffect(() => {
    if (token) { loadPosts(); loadExperience(); }
  }, [token]);

  const logout = () => { localStorage.removeItem('admin_token'); setToken(''); };
  const deletePost = async (id: string) => { if (!confirm('Delete this post?')) return; await fetch(`${API}/posts/${id}`, { method: 'DELETE', headers: authHeaders }); loadPosts(); };
  const toggleVisibility = async (p: Post) => {
    await fetch(`${API}/posts/${p.id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ ...p, visibility: p.visibility === 'public' ? 'private' : 'public', tags: p.tags }) });
    loadPosts();
  };

  if (!token) return <LoginForm onLogin={setToken} />;

  const currentList = tab === 'posts' ? posts : tab === 'runbooks' ? runbooks : [];

  return (
    <div className="min-h-screen bg-devops-bg text-white">
      {/* Top bar */}
      <div className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="text-devops-accent" size={20} />
            <span className="font-bold text-devops-accent font-mono">admin</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/')} className="text-xs px-3 py-1.5 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">← Portfolio</button>
            <button onClick={logout} className="text-xs px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center gap-1">
              <LogOut size={12} />Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          {[
            { key: 'posts', label: 'Blog Posts', icon: FileText },
            { key: 'runbooks', label: 'Runbooks', icon: BookMarked },
            { key: 'experience', label: 'Experience', icon: Briefcase },
          ].map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => { setTab(key as typeof tab); setEditing(null); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === key ? 'bg-devops-accent text-slate-900' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              <Icon size={14} />{label}
            </button>
          ))}
        </div>

        {/* Post / Runbook editor */}
        {(tab === 'posts' || tab === 'runbooks') && (
          <>
            <AnimatePresence>
              {editing && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 mb-8">
                  <PostForm
                    post={editing === 'new' ? null : editing}
                    token={token}
                    onSave={() => { setEditing(null); loadPosts(); }}
                    onCancel={() => setEditing(null)}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{tab === 'posts' ? 'Blog Posts' : 'Runbooks'} ({currentList.length})</h2>
              <button onClick={() => setEditing('new')} className="flex items-center gap-2 px-4 py-2 bg-devops-accent text-slate-900 rounded-lg text-sm font-semibold hover:bg-devops-accent/90 transition-colors">
                <Plus size={14} /> New {tab === 'posts' ? 'Post' : 'Runbook'}
              </button>
            </div>

            <div className="space-y-3">
              {currentList.map(post => (
                <div key={post.id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2 h-2 rounded-full ${post.visibility === 'public' ? 'bg-devops-success' : 'bg-slate-500'}`} />
                      <h3 className="font-medium truncate">{post.title}</h3>
                    </div>
                    <div className="flex gap-3 text-xs text-slate-500">
                      <span className="font-mono">{post.slug}</span>
                      <span>{post.read_time} min read</span>
                      <span>{new Date(post.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => toggleVisibility(post)} title={post.visibility === 'public' ? 'Make private' : 'Make public'}
                      className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                      {post.visibility === 'public' ? <Globe size={14} className="text-devops-success" /> : <Lock size={14} className="text-slate-400" />}
                    </button>
                    <button onClick={() => setEditing(post)} className="p-2 bg-slate-700 rounded-lg hover:bg-devops-accent/20 transition-colors">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => deletePost(post.id)} className="p-2 bg-slate-700 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {currentList.length === 0 && <div className="text-center py-12 text-slate-500">No {tab === 'posts' ? 'posts' : 'runbooks'} yet.</div>}
            </div>
          </>
        )}

        {/* Experience editor */}
        {tab === 'experience' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4">Work Experience ({experience.length})</h2>
            {experience.map(exp => (
              <div key={exp.id} className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
                <button onClick={() => setExpandedExp(expandedExp === exp.id ? null : exp.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-700/30 transition-colors">
                  <div className="text-left">
                    <div className="font-semibold">{exp.role} at {exp.company}</div>
                    <div className="text-slate-400 text-sm">{exp.period}</div>
                  </div>
                  {expandedExp === exp.id ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
                </button>
                <AnimatePresence>
                  {expandedExp === exp.id && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <ExperienceEditForm exp={exp} token={token} onSave={() => loadExperience()} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ExperienceEditForm({ exp, token, onSave }: { exp: Experience; token: string; onSave: () => void }) {
  const [form, setForm] = useState({ ...exp, achievements: exp.achievements.join('\n'), technologies: exp.technologies.join(', ') });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    await fetch(`${API}/experience/${exp.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        achievements: form.achievements.split('\n').map(a => a.trim()).filter(Boolean),
        technologies: form.technologies.split(',').map(t => t.trim()).filter(Boolean),
      }),
    });
    setSaving(false); onSave();
  };

  return (
    <form onSubmit={submit} className="p-4 border-t border-slate-700 space-y-3">
      <div className="grid md:grid-cols-3 gap-3">
        <div><label className="text-xs text-slate-400">Company</label><input value={form.company} onChange={e => setForm(f => ({...f, company: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
        <div><label className="text-xs text-slate-400">Role</label><input value={form.role} onChange={e => setForm(f => ({...f, role: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
        <div><label className="text-xs text-slate-400">Period</label><input value={form.period} onChange={e => setForm(f => ({...f, period: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
      </div>
      <div><label className="text-xs text-slate-400">Description</label><textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent resize-none" /></div>
      <div><label className="text-xs text-slate-400">Achievements (one per line)</label><textarea value={form.achievements} onChange={e => setForm(f => ({...f, achievements: e.target.value}))} rows={3} className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent font-mono resize-none" /></div>
      <div><label className="text-xs text-slate-400">Technologies (comma-separated)</label><input value={form.technologies} onChange={e => setForm(f => ({...f, technologies: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
      <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-devops-accent text-slate-900 rounded-lg text-sm font-semibold hover:bg-devops-accent/90 transition-colors">
        <Save size={13} />{saving ? 'Saving…' : 'Save Changes'}
      </button>
    </form>
  );
}
