import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Tag, Clock, Calendar, Search, ArrowLeft } from 'lucide-react';

const API = '/api';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  cover_image: string | null;
  tags: string[];
  type: string;
  read_time: number;
  created_at: string;
  updated_at: string;
}

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filtered, setFiltered] = useState<Post[]>([]);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/posts?type=blog`)
      .then(r => r.json())
      .then(data => { setPosts(data); setFiltered(data); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = posts;
    if (activeTag !== 'All') result = result.filter(p => p.tags.includes(activeTag));
    if (search) result = result.filter(p =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.excerpt?.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, activeTag, posts]);

  const allTags = ['All', ...Array.from(new Set(posts.flatMap(p => p.tags)))];

  return (
    <div className="min-h-screen bg-devops-bg text-white">
      {/* Header */}
      <div className="bg-slate-900/80 border-b border-slate-800 sticky top-0 z-20 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/" className="text-slate-400 hover:text-devops-accent transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <span className="text-devops-accent font-mono font-bold text-lg">~/blog</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-devops-accent/10 rounded-full text-devops-accent text-sm font-medium mb-4">
            <BookOpen size={16} />
            DevOps Blog
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Technical <span className="gradient-text">Writing</span>
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Deep dives into Kubernetes, GitOps, cloud architecture, and infrastructure engineering.
          </p>
        </motion.div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search posts…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent text-sm transition-colors"
          />
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-10">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTag === tag
                  ? 'bg-devops-accent text-slate-900'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {tag !== 'All' && <Tag size={10} />}
              {tag}
            </button>
          ))}
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-slate-800/50 rounded-xl h-64 animate-pulse border border-slate-700" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500">No posts found.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filtered.map((post, i) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Link to={`/blog/${post.slug}`} className="block group">
                  <div className="bg-slate-800/50 rounded-xl overflow-hidden border border-slate-700 hover:border-devops-accent/50 transition-all duration-300 h-full">
                    {post.cover_image && (
                      <img
                        src={`/uploads/${post.cover_image}`}
                        alt={post.title}
                        className="w-full h-44 object-cover group-hover:opacity-90 transition-opacity"
                      />
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mb-3">
                        <span className="flex items-center gap-1"><Calendar size={11} />{new Date(post.created_at).toLocaleDateString()}</span>
                        {post.updated_at && post.updated_at !== post.created_at && (
                          <span className="flex items-center gap-1 text-devops-accent/80 italic"><Clock size={11} />Updated: {new Date(post.updated_at).toLocaleDateString()}</span>
                        )}
                        <span className="flex items-center gap-1"><Clock size={11} />{post.read_time} min read</span>
                      </div>
                      <h2 className="text-lg font-bold mb-2 group-hover:text-devops-accent transition-colors leading-snug">
                        {post.title}
                      </h2>
                      <p className="text-slate-400 text-sm mb-4 line-clamp-3">{post.excerpt}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.map(tag => (
                          <span key={tag} className="px-2 py-0.5 bg-slate-700/50 rounded text-xs text-slate-400">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
