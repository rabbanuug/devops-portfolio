import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Lock, Eye, EyeOff, Plus, Edit2, Trash2, Globe, LogOut, BookMarked, Briefcase, ChevronDown, ChevronUp, Save, X, Image as ImageIcon, FileText, ExternalLink, ClipboardCopy, Code } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import 'highlight.js/styles/github-dark.css';
import { CodeBlock } from '../components/CodeBlock';

const API = '/api';

interface Post { id: string; title: string; slug: string; excerpt: string; tags: string[]; type: string; visibility: string; read_time: number; created_at: string; updated_at: string; }
interface Experience { id: string; company: string; role: string; period: string; description: string; achievements: string[]; technologies: string[]; sort_order: number; created_at?: string; updated_at?: string; }
interface Project { id: string; title: string; description: string; cover_image: string | null; github_url: string | null; demo_url: string | null; tags: string[]; sort_order: number; created_at: string; updated_at: string; }

// Simple markdown editor with live preview
function MarkdownEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview' | 'split'>('edit');
  
  return (
    <div className="border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden flex flex-col">
      <div className="bg-slate-100 dark:bg-slate-800 flex items-center gap-2 px-3 py-2 border-b border-slate-300 dark:border-slate-700">
        <button type="button" onClick={() => setPreviewMode('edit')} className={`text-xs px-3 py-1 rounded ${previewMode === 'edit' ? 'bg-devops-accent text-slate-900' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-700'}`}>Edit</button>
        <button type="button" onClick={() => setPreviewMode('split')} className={`text-xs px-3 py-1 rounded ${previewMode === 'split' ? 'bg-devops-accent text-slate-900' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-700'}`}>Split</button>
        <button type="button" onClick={() => setPreviewMode('preview')} className={`text-xs px-3 py-1 rounded ${previewMode === 'preview' ? 'bg-devops-accent text-slate-900' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-700'}`}>Preview</button>
      </div>
      
      <div className={`flex flex-col md:flex-row min-h-64 ${previewMode === 'preview' ? 'bg-white dark:bg-slate-900' : ''}`}>
        {(previewMode === 'edit' || previewMode === 'split') && (
          <textarea
            value={value}
            onChange={e => onChange(e.target.value)}
            className={`bg-white dark:bg-slate-900 p-4 font-mono text-sm text-slate-800 dark:text-slate-200 focus:outline-none resize-y ${previewMode === 'split' ? 'w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-300 dark:border-slate-700' : 'w-full'}`}
            placeholder="Write your post in Markdown…"
          />
        )}
        
        {(previewMode === 'preview' || previewMode === 'split') && (
          <div className={`p-4 bg-white dark:bg-slate-900 prose prose-invert prose-sm max-w-none overflow-y-auto ${previewMode === 'split' ? 'w-full md:w-1/2' : 'w-full'}`}>
            <ReactMarkdown
              rehypePlugins={[rehypeHighlight]}
              remarkPlugins={[remarkGfm]}
              components={{
                code: CodeBlock as any
              }}
            >
              {value || '*Nothing to preview yet...*'}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}

// Login form
function LoginForm({ onLogin }: { onLogin: (success: boolean) => void }) {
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
    // FIX: SEC-001 — We no longer set 'admin_token' in localStorage
    // The server sets an httpOnly cookie
    onLogin(true); // Signal login success
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-devops-bg flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-devops-accent/10 rounded-2xl mb-4">
            <Terminal className="text-devops-accent" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Panel</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Portfolio management</p>
        </div>
        <form onSubmit={submit} className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-300 dark:border-slate-700 space-y-4">
          {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm transition-colors" placeholder="admin@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Password</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm transition-colors pr-10" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400">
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
function PostForm({ post, isAuthenticated, onSave, onCancel }: {
  post?: Post | null; isAuthenticated: boolean; onSave: () => void; onCancel: () => void;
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
      // FIX: SEC-001 — use credentials: 'include' instead of Bearer token
      fetch(`${API}/posts/${post.slug}`, { credentials: 'include' })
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
    // FIX: SEC-001 — use credentials: 'include'
    const res = await fetch(url, { method, credentials: 'include', body: fd });
    setSaving(false);
    if (!res.ok) { const d = await res.json(); return setError(d.error || 'Save failed'); }
    onSave();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-xl font-bold">{post ? 'Edit Post' : 'New Post'}</h2>
      {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm">{error}</div>}

      <div className="grid md:grid-cols-2 gap-4">
        <div><label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Title *</label><input value={form.title} onChange={e => { set('title', e.target.value); if (!post) set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')); }} required className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm" /></div>
        <div><label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Slug *</label><input value={form.slug} onChange={e => set('slug', e.target.value)} required className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm font-mono" /></div>
      </div>

      <div><label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Excerpt</label><textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)} rows={2} className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm resize-none" /></div>

      <div><label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Body (Markdown) *</label><MarkdownEditor value={form.body} onChange={v => set('body', v)} /></div>

      <div className="grid md:grid-cols-3 gap-4">
        <div><label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Tags (comma-separated)</label><input value={form.tags} onChange={e => set('tags', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm" placeholder="Docker, Kubernetes" /></div>
        <div><label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Type</label><select value={form.type} onChange={e => set('type', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm"><option value="blog">Blog</option><option value="runbook">Runbook</option></select></div>
        <div><label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Visibility</label><select value={form.visibility} onChange={e => set('visibility', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm"><option value="public">Public</option><option value="private">Private (hidden)</option></select></div>
      </div>

      <div>
        <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Cover Image (max 5MB, JPG/PNG/WebP)</label>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" />
        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm hover:border-devops-accent/50 transition-colors">
          <ImageIcon size={14} />{file ? file.name : 'Choose image…'}
        </button>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-devops-accent text-slate-900 rounded-lg font-semibold hover:bg-devops-accent/90 transition-colors text-sm">
          <Save size={14} />{saving ? 'Saving…' : 'Save Post'}
        </button>
        <button type="button" onClick={onCancel} className="flex items-center gap-2 px-5 py-2.5 bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-600 transition-colors text-sm">
          <X size={14} />Cancel
        </button>
      </div>
    </form>
  );
}

// Main Admin component
export default function AdminPage() {
  // FIX: SEC-001 — Since the token is httpOnly, we don't have access to inspect it
  // We use a simple boolean flag. If API calls 401, we reset it
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    // We check if they have a generic 'admin_session_active' flag for convenience,
    // to avoid a full flash of login screen, but truth is enforced by backend
    return localStorage.getItem('admin_session_active') === 'true';
  });
  const [tab, setTab] = useState<'posts' | 'runbooks' | 'experience' | 'projects'>('posts');
  const [posts, setPosts] = useState<Post[]>([]);
  const [runbooks, setRunbooks] = useState<Post[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [editing, setEditing] = useState<Post | null | 'new'>(null);
  const [expandedExp, setExpandedExp] = useState<string | null>(null);
  const [expandedProj, setExpandedProj] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const navigate = useNavigate();

  // Helper handling 401s auto-logouts
  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const res = await fetch(url, { ...options, credentials: 'include' });
    if (res.status === 401) {
      setIsAuthenticated(false);
      localStorage.removeItem('admin_session_active');
    }
    return res;
  };

  const loadPosts = async () => {
    const [bp, rp] = await Promise.all([
      fetchWithAuth(`${API}/posts/all?type=blog`).then(r => r.ok ? r.json() : []),
      fetchWithAuth(`${API}/posts/all?type=runbook`).then(r => r.ok ? r.json() : []),
    ]);
    setPosts(Array.isArray(bp) ? bp : []);
    setRunbooks(Array.isArray(rp) ? rp : []);
  };

  const loadExperience = () =>
    fetchWithAuth(`${API}/experience`).then(r => r.ok ? r.json() : []).then(d => setExperience(Array.isArray(d) ? d : []));

  const loadProjects = () =>
    fetchWithAuth(`${API}/projects`).then(r => r.ok ? r.json() : []).then(d => setProjects(Array.isArray(d) ? d : []));

  useEffect(() => {
    if (isAuthenticated) { loadPosts(); loadExperience(); loadProjects(); }
  }, [isAuthenticated]);

  const handleLogin = () => {
    localStorage.setItem('admin_session_active', 'true');
    setIsAuthenticated(true);
  }

  // FIX: SEC-001 — Call true logout endpoint to clear httpOnly cookie
  const logout = async () => {
    await fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include' });
    localStorage.removeItem('admin_session_active');
    setIsAuthenticated(false); 
  };
  
  const deletePost = async (id: string) => { if (!confirm('Delete this post?')) return; await fetchWithAuth(`${API}/posts/${id}`, { method: 'DELETE' }); loadPosts(); };
  const toggleVisibility = async (p: Post) => {
    await fetchWithAuth(`${API}/posts/${p.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p, visibility: p.visibility === 'public' ? 'private' : 'public', tags: p.tags }) });
    loadPosts();
  };

  if (!isAuthenticated) return <LoginForm onLogin={handleLogin} />;

  const currentList = tab === 'posts' ? posts : tab === 'runbooks' ? runbooks : [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-devops-bg text-slate-900 dark:text-white">
      {/* Top bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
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
            { key: 'projects', label: 'Projects', icon: Code },
          ].map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => { setTab(key as typeof tab); setEditing(null); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === key ? 'bg-devops-accent text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-700'}`}>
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
                  className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-300 dark:border-slate-700 mb-8">
                  <PostForm
                    post={editing === 'new' ? null : editing}
                    isAuthenticated={isAuthenticated}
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
                <div key={post.id} className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-300 dark:border-slate-700 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2 h-2 rounded-full ${post.visibility === 'public' ? 'bg-devops-success' : 'bg-slate-500'}`} />
                      <h3 className="font-medium truncate">{post.title}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-mono">{post.slug}</span>
                      <span>{post.read_time} min read</span>
                      <span>Created: {new Date(post.created_at).toLocaleDateString()}</span>
                      {post.updated_at && post.updated_at !== post.created_at && (
                        <span className="text-devops-accent/80 italic">Updated: {new Date(post.updated_at).toLocaleDateString()}</span>
                      )}
                      
                      {/* FIX: ADMIN-LINK-01 — direct public link from admin list */}
                      <div className="flex items-center ml-2 border-l border-slate-300 dark:border-slate-700 pl-3">
                        <a
                          href={post.type === 'blog' ? `/blog/${post.slug}` : `/runbooks/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open public page"
                          className="inline-flex items-center gap-1 text-blue-500 hover:text-blue-700 dark:text-blue-400"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Link</span>
                        </a>
                        
                        {/* FIX: ADMIN-LINK-01 — copy full URL to clipboard */}
                        <button
                          onClick={() => {
                            const publicPath = post.type === 'blog' ? `/blog/${post.slug}` : `/runbooks/${post.slug}`;
                            navigator.clipboard.writeText(`${window.location.origin}${publicPath}`);
                            setCopied(post.id);
                            setTimeout(() => setCopied(null), 2000);
                          }}
                          title="Copy public URL"
                          className="ml-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                          {copied === post.id ? <span className="text-devops-success">✓ Copied</span> : <ClipboardCopy className="h-3 w-3" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => toggleVisibility(post)} title={post.visibility === 'public' ? 'Make private' : 'Make public'}
                      className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                      {post.visibility === 'public' ? <Globe size={14} className="text-devops-success" /> : <Lock size={14} className="text-slate-600 dark:text-slate-400" />}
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
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Work Experience ({experience.length})</h2>
              <button
                onClick={() => {
                  const newId = 'new';
                  if (!experience.find(e => e.id === newId)) {
                    setExperience([{ id: newId, company: '', role: '', period: '', description: '', achievements: [], technologies: [], sort_order: experience.length, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }, ...experience]);
                  }
                  setExpandedExp(newId);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-devops-accent text-slate-900 rounded-lg text-sm font-semibold hover:bg-devops-accent/90 transition-colors"
              >
                <Plus size={14} /> Add Experience
              </button>
            </div>
            {experience.map(exp => (
              <div key={exp.id} className="bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden">
                <button onClick={() => setExpandedExp(expandedExp === exp.id ? null : exp.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-700/30 transition-colors">
                  <div className="text-left">
                    <div className="font-semibold">{exp.role} at {exp.company}</div>
                    <div className="text-slate-600 dark:text-slate-400 text-sm">{exp.period}</div>
                  </div>
                  {expandedExp === exp.id ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
                </button>
                <AnimatePresence>
                  {expandedExp === exp.id && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <ExperienceEditForm exp={exp} onSave={() => loadExperience()} onDelete={() => loadExperience()} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}

        {/* Projects editor */}
        {tab === 'projects' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Projects ({projects.length})</h2>
              <button
                onClick={() => {
                  const newId = 'new';
                  if (!projects.find(p => p.id === newId)) {
                    setProjects([{ id: newId, title: 'New Project', description: '', cover_image: null, github_url: '', demo_url: '', tags: [], sort_order: projects.length, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }, ...projects]);
                  }
                  setExpandedProj(newId);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-devops-accent text-slate-900 rounded-lg text-sm font-semibold hover:bg-devops-accent/90 transition-colors"
              >
                <Plus size={14} /> Add Project
              </button>
            </div>
            {projects.map(proj => (
              <div key={proj.id} className="bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden">
                <button onClick={() => setExpandedProj(expandedProj === proj.id ? null : proj.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-700/30 transition-colors">
                  <div className="text-left flex items-center gap-3">
                    {proj.cover_image ? (
                      <img src={`/api/uploads/${proj.cover_image}`} alt="" className="w-10 h-10 rounded object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                        <ImageIcon size={16} className="text-slate-400" />
                      </div>
                    )}
                    <div>
                      <div className="font-semibold">{proj.title}</div>
                      <div className="text-slate-600 dark:text-slate-400 text-sm truncate max-w-sm">{proj.description}</div>
                    </div>
                  </div>
                  {expandedProj === proj.id ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
                </button>
                <AnimatePresence>
                  {expandedProj === proj.id && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <ProjectEditForm proj={proj} onSave={() => loadProjects()} onDelete={() => loadProjects()} />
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

function ExperienceEditForm({ exp, onSave, onDelete }: { exp: Experience; onSave: () => void; onDelete?: () => void }) {
  const [form, setForm] = useState({ ...exp, achievements: exp.achievements.join('\n'), technologies: exp.technologies.join(', ') });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError(null);
    const isNew = exp.id === 'new';
    const method = isNew ? 'POST' : 'PUT';
    const url = isNew ? `${API}/experience` : `${API}/experience/${exp.id}`;
    
    const res = await fetch(url, {
      method,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        achievements: form.achievements.split('\n').map(a => a.trim()).filter(Boolean),
        technologies: form.technologies.split(',').map(t => t.trim()).filter(Boolean),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      if (res.status === 409) setError('Experience entry already exists (duplicates are ignored).');
      else setError('Failed to save experience entry.');
      return;
    }
    onSave();
  };

  const handleDelete = async () => {
    if (!confirm('Delete this experience entry?')) return;
    if (exp.id === 'new') { onSave(); return; }
    await fetch(`${API}/experience/${exp.id}`, { method: 'DELETE', credentials: 'include' });
    if (onDelete) onDelete();
  };

  return (
    <form onSubmit={submit} className="p-4 border-t border-slate-300 dark:border-slate-700 space-y-3">
      {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
      <div className="grid md:grid-cols-3 gap-3">
        <div><label className="text-xs text-slate-600 dark:text-slate-400">Company</label><input required value={form.company} onChange={e => setForm(f => ({...f, company: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
        <div><label className="text-xs text-slate-600 dark:text-slate-400">Role</label><input required value={form.role} onChange={e => setForm(f => ({...f, role: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
        <div><label className="text-xs text-slate-600 dark:text-slate-400">Period</label><input required value={form.period} onChange={e => setForm(f => ({...f, period: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
      </div>
      <div><label className="text-xs text-slate-600 dark:text-slate-400">Description</label><textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent resize-none" /></div>
      <div><label className="text-xs text-slate-600 dark:text-slate-400">Achievements (one per line)</label><textarea value={form.achievements} onChange={e => setForm(f => ({...f, achievements: e.target.value}))} rows={3} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent font-mono resize-none" /></div>
      <div><label className="text-xs text-slate-600 dark:text-slate-400">Technologies (comma-separated)</label><input value={form.technologies} onChange={e => setForm(f => ({...f, technologies: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
      
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-devops-accent text-slate-900 rounded-lg text-sm font-semibold hover:bg-devops-accent/90 transition-colors">
          <Save size={13} />{saving ? 'Saving…' : 'Save Changes'}
        </button>
        <button type="button" onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg text-sm font-semibold transition-colors">
          <Trash2 size={13} />Delete
        </button>
      </div>
    </form>
  );
}

function ProjectEditForm({ proj, onSave, onDelete }: { proj: Project; onSave: () => void; onDelete?: () => void }) {
  const [form, setForm] = useState({ ...proj, tags: proj.tags.join(', ') });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError(null);
    const isNew = proj.id === 'new';
    const method = isNew ? 'POST' : 'PUT';
    const url = isNew ? `${API}/projects` : `${API}/projects/${proj.id}`;
    
    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('description', form.description);
    formData.append('github_url', form.github_url || '');
    formData.append('demo_url', form.demo_url || '');
    formData.append('tags', JSON.stringify(form.tags.split(',').map(t => t.trim()).filter(Boolean)));
    if (file) formData.append('cover_image', file);

    const res = await fetch(url, { method, credentials: 'include', body: formData });
    setSaving(false);
    if (!res.ok) {
      setError('Failed to save project.');
      return;
    }
    setFile(null);
    onSave();
  };

  const handleDelete = async () => {
    if (!confirm('Delete this project?')) return;
    if (proj.id === 'new') { onSave(); return; }
    await fetch(`${API}/projects/${proj.id}`, { method: 'DELETE', credentials: 'include' });
    if (onDelete) onDelete();
  };

  return (
    <form onSubmit={submit} className="p-4 border-t border-slate-300 dark:border-slate-700 space-y-3">
      {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
      <div className="grid md:grid-cols-2 gap-3">
        <div><label className="text-xs text-slate-600 dark:text-slate-400">Title</label><input required value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
        <div><label className="text-xs text-slate-600 dark:text-slate-400">Tags (comma-separated)</label><input value={form.tags} onChange={e => setForm(f => ({...f, tags: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
      </div>
      <div><label className="text-xs text-slate-600 dark:text-slate-400">Description</label><textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent resize-none" /></div>
      <div className="grid md:grid-cols-2 gap-3">
        <div><label className="text-xs text-slate-600 dark:text-slate-400">GitHub URL</label><input value={form.github_url || ''} onChange={e => setForm(f => ({...f, github_url: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
        <div><label className="text-xs text-slate-600 dark:text-slate-400">Demo URL</label><input value={form.demo_url || ''} onChange={e => setForm(f => ({...f, demo_url: e.target.value}))} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-devops-accent" /></div>
      </div>
      
      <div>
        <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Cover Image</label>
        <div className="flex items-center gap-3">
          {(file || form.cover_image) && (
            <img 
              src={file ? URL.createObjectURL(file) : `/api/uploads/${form.cover_image}`} 
              alt="Cover" 
              className="w-16 h-16 rounded object-cover bg-slate-200 dark:bg-slate-800" 
            />
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" />
          <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm hover:border-devops-accent/50 transition-colors">
            <ImageIcon size={14} />{file ? file.name : (form.cover_image ? 'Change image…' : 'Upload image…')}
          </button>
        </div>
      </div>
      
      <div className="flex gap-2 pt-2">
        <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-devops-accent text-slate-900 rounded-lg text-sm font-semibold hover:bg-devops-accent/90 transition-colors">
          <Save size={13} />{saving ? 'Saving…' : 'Save Project'}
        </button>
        <button type="button" onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg text-sm font-semibold transition-colors">
          <Trash2 size={13} />Delete
        </button>
      </div>
    </form>
  );
}
