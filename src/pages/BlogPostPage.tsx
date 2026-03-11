import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';

const API = '/api';

interface Post {
  id: string;
  title: string;
  slug: string;
  body: string;
  excerpt: string;
  cover_image: string | null;
  tags: string[];
  read_time: number;
  created_at: string;
  updated_at: string;
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`${API}/posts/${slug}`)
      .then(r => {
        if (!r.ok) { setNotFound(true); return null; }
        return r.json();
      })
      .then(data => { if (data) setPost(data); })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (post) document.title = `${post.title} | Blog`;
  }, [post]);

  if (loading) return (
    <div className="min-h-screen bg-devops-bg flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-devops-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (notFound || !post) return (
    <div className="min-h-screen bg-devops-bg flex flex-col items-center justify-center text-white gap-4">
      <h1 className="text-3xl font-bold">Post not found</h1>
      <Link to="/blog" className="text-devops-accent hover:underline flex items-center gap-2">
        <ArrowLeft size={16} /> Back to blog
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-devops-bg text-white">
      {/* Top bar */}
      <div className="bg-slate-900/80 border-b border-slate-800 sticky top-0 z-20 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/blog" className="text-slate-400 hover:text-devops-accent transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <span className="text-slate-400 font-mono text-sm">~/blog/<span className="text-devops-accent">{slug}</span></span>
        </div>
      </div>

      <article className="max-w-3xl mx-auto px-4 py-12">
        {/* Cover image */}
        {post.cover_image && (
          <motion.img
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            src={`/uploads/${post.cover_image}`}
            alt={post.title}
            className="w-full h-64 object-cover rounded-xl mb-8 border border-slate-700"
          />
        )}

        {/* Meta */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mb-4">
            <span className="flex items-center gap-1.5"><Calendar size={14} />{new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            {post.updated_at && post.updated_at !== post.created_at && (
              <span className="flex items-center gap-1.5 text-devops-accent italic"><Clock size={14} />Last Updated: {new Date(post.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            )}
            <span className="flex items-center gap-1.5"><Clock size={14} />{post.read_time} min read</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">{post.title}</h1>
          {post.excerpt && <p className="text-slate-400 text-lg mb-6 leading-relaxed">{post.excerpt}</p>}

          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map(tag => (
              <span key={tag} className="flex items-center gap-1 px-3 py-1 bg-devops-accent/10 text-devops-accent rounded-full text-xs font-medium">
                <Tag size={10} />{tag}
              </span>
            ))}
          </div>

          <hr className="border-slate-800 mb-8" />

          {/* Markdown body */}
          <div className="prose prose-invert prose-slate prose-code:text-devops-accent prose-headings:text-white prose-a:text-devops-accent max-w-none">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]} 
              rehypePlugins={[rehypeHighlight]}
              components={{
                code: CodeBlock as any
              }}
            >
              {post.body}
            </ReactMarkdown>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-slate-800">
          <Link to="/blog" className="inline-flex items-center gap-2 text-devops-accent hover:underline">
            <ArrowLeft size={16} /> Back to all posts
          </Link>
        </div>
      </article>
    </div>
  );
}
