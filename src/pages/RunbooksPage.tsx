import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { ArrowLeft, BookMarked, Lock, Globe, ChevronRight } from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';

const API = '/api';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  visibility: string;
  read_time: number;
  created_at: string;
  updated_at: string;
}

export default function RunbooksPage() {
  const [runbooks, setRunbooks] = useState<Post[]>([]);
  const [selected, setSelected] = useState<Post | null>(null);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/posts?type=runbook`)
      .then(r => r.json())
      .then(data => { setRunbooks(data); })
      .finally(() => setLoading(false));
  }, []);

  const openRunbook = async (rb: Post) => {
    setSelected(rb);
    const res = await fetch(`${API}/posts/${rb.slug}`);
    const data = await res.json();
    setBody(data.body || '');
  };

  if (selected) return (
    <div className="min-h-screen bg-devops-bg text-white">
      <div className="bg-slate-900/80 border-b border-slate-800 sticky top-0 z-20 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => { setSelected(null); setBody(''); }} className="text-slate-400 hover:text-devops-accent transition-colors">
            <ArrowLeft size={20} />
          </button>
          <span className="text-slate-400 font-mono text-sm">~/runbooks/<span className="text-devops-accent">{selected.slug}</span></span>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-4">{selected.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mb-8">
          <span>Created: {new Date(selected.created_at).toLocaleDateString()}</span>
          {selected.updated_at && selected.updated_at !== selected.created_at && (
            <span className="text-devops-accent italic">Updated: {new Date(selected.updated_at).toLocaleDateString()}</span>
          )}
          <span>{selected.read_time} min read</span>
        </div>
        <div className="flex flex-wrap gap-2 mb-8">
          {selected.tags.map(tag => (
            <span key={tag} className="px-3 py-1 bg-devops-accent/10 text-devops-accent rounded-full text-xs font-medium">{tag}</span>
          ))}
        </div>
        <div className="prose prose-invert prose-slate prose-code:text-devops-accent prose-headings:text-white prose-a:text-devops-accent max-w-none">
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]} 
            rehypePlugins={[rehypeHighlight]}
            components={{
              code: CodeBlock as any
            }}
          >
            {body}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-devops-bg text-white">
      <div className="bg-slate-900/80 border-b border-slate-800 sticky top-0 z-20 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/" className="text-slate-400 hover:text-devops-accent transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <span className="text-devops-accent font-mono font-bold text-lg">~/runbooks</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-devops-accent/10 rounded-full text-devops-accent text-sm font-medium mb-4">
            <BookMarked size={16} /> Operational Runbooks
          </div>
          <h1 className="text-4xl font-bold mb-4">
            <span className="gradient-text">Runbooks</span>
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Step-by-step operational guides for common DevOps tasks and incident response procedures.
          </p>
        </motion.div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-800/50 rounded-xl animate-pulse border border-slate-700" />)}
          </div>
        ) : runbooks.length === 0 ? (
          <div className="text-center py-20 text-slate-500">No public runbooks yet.</div>
        ) : (
          <div className="space-y-3">
            {runbooks.map((rb, i) => (
              <motion.div
                key={rb.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <button
                  onClick={() => openRunbook(rb)}
                  className="w-full text-left bg-slate-800/50 rounded-xl p-5 border border-slate-700 hover:border-devops-accent/50 transition-all duration-200 group flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-devops-accent/10 rounded-lg mt-0.5 flex-shrink-0">
                      {rb.visibility === 'public' ? (
                        <Globe size={16} className="text-devops-accent" />
                      ) : (
                        <Lock size={16} className="text-devops-orange" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold group-hover:text-devops-accent transition-colors mb-1">{rb.title}</h3>
                      <p className="text-slate-400 text-sm line-clamp-1">{rb.excerpt}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {rb.tags.map(tag => (
                          <span key={tag} className="px-2 py-0.5 bg-slate-700/50 rounded text-xs text-slate-400">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-600 group-hover:text-devops-accent transition-colors flex-shrink-0" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
