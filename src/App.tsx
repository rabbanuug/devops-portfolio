import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Terminal, Cloud, Server, Container, GitBranch, Database,
  Monitor, Shield, Code, Github, Linkedin, Mail, Download,
  ChevronRight, Layers, Box, Workflow, Cpu, Globe, Zap,
  ExternalLink, Copy, Check, Menu, X, Award, Briefcase,
  Layers3, HardDrive, Network, Smartphone, Lock, Settings,
  ArrowRight, MapPin, Clock, FileText, BookOpen, Cpu as ServerIcon,
  BookMarked, Sparkles, CheckCircle2, Circle, Wrench, Hash, Send, Eye
} from 'lucide-react';
import * as si from 'simple-icons';

// Personal info
const personalInfo = {
  name: 'Golam Rabbani',
  title: 'DevOps Engineer',
  tagline: 'Building reliable, scalable infrastructure with Kubernetes, GitOps, and cloud-native technologies.',
  location: 'Dhaka, Bangladesh',
  timezone: 'UTC+6',
  availability: 'Open to opportunities',
  email: 'hello@devops.engineer',
  github: 'https://github.com/rabbanuug',
  linkedin: 'https://linkedin.com/in/rabbanuug',
  resumeUrl: '#',
};

// Blog posts data
const blogPosts = [
  {
    id: 1,
    title: 'Zero-Downtime Deployments: Lessons Learned from Production',
    date: '2026-02-15',
    readTime: '8 min read',
    excerpt: 'After managing hundreds of deployments, here are the key strategies that actually work for achieving zero-downtime releases.',
    tags: ['Kubernetes', 'GitOps', 'Best Practices'],
    slug: 'zero-downtime-deployments',
  },
  {
    id: 2,
    title: 'Building a Self-Healing Infrastructure with Kubernetes',
    date: '2026-01-28',
    readTime: '12 min read',
    excerpt: 'How to implement liveness probes, readiness checks, and custom controllers to create truly autonomous systems.',
    tags: ['Kubernetes', 'Automation', 'SRE'],
    slug: 'self-healing-infrastructure',
  },
  {
    id: 3,
    title: 'Cost Optimization Strategies for AWS EKS Clusters',
    date: '2025-12-10',
    readTime: '10 min read',
    excerpt: 'Practical tips to reduce your Kubernetes cloud bill by 40% without sacrificing performance or reliability.',
    tags: ['AWS', 'Cost Optimization', 'EKS'],
    slug: 'eks-cost-optimization',
  },
];

// Homelab infrastructure
const homelab = {
  description: 'A personal infrastructure lab for testing, learning, and experimenting with cutting-edge technologies.',
  specs: [
    { label: 'Nodes', value: '3x Raspberry Pi 4B (8GB)' },
    { label: 'Storage', value: '4TB NAS' },
    { label: 'Network', value: 'VLANs, WireGuard VPN' },
    { label: 'Services', value: '30+ Containers' },
  ],
  services: [
    { name: 'Kubernetes (k3s)', status: 'running', icon: Container },
    { name: 'Prometheus + Grafana', status: 'running', icon: Monitor },
    { name: 'Docker Registry', status: 'running', icon: Box },
    { name: 'VPN (WireGuard)', status: 'running', icon: Lock },
    { name: 'Home Assistant', status: 'running', icon: Smartphone },
    { name: 'Pi-hole DNS', status: 'running', icon: Network },
  ],
};

// DevOps Philosophy
const philosophy = [
  {
    title: 'Automate Everything',
    description: 'If you do it more than twice, write a script. Manual processes are prone to failure and don\'t scale.',
    icon: Wrench,
  },
  {
    title: 'Infrastructure as Code',
    description: 'Every infrastructure change should be versioned, reviewed, and automated. No snowflake servers.',
    icon: Code,
  },
  {
    title: 'Observability First',
    description: 'You can\'t fix what you can\'t see. Invest early in logging, metrics, and tracing.',
    icon: EyeIcon,
  },
  {
    title: 'Fail Fast, Recover Faster',
    description: 'Design for failure. Embrace chaos engineering and practice incident response regularly.',
    icon: Shield,
  },
];

// Skill categories with simple-icons slugs
const skillCategories = [
  {
    name: 'Cloud & Infrastructure',
    icon: Cloud,
    skills: [
      { name: 'AWS', slug: 'amazonaws' },
      { name: 'Azure', slug: 'microsoftazure' },
      { name: 'GCP', slug: 'googlecloud' },
      { name: 'Terraform', slug: 'terraform' },
      { name: 'CloudFormation', slug: 'amazonaws' },
    ]
  },
  {
    name: 'Containerization',
    icon: Container,
    skills: [
      { name: 'Docker', slug: 'docker' },
      { name: 'Kubernetes', slug: 'kubernetes' },
      { name: 'Helm', slug: 'helm' },
      { name: 'OpenShift', slug: 'redhatopenshift' },
    ]
  },
  {
    name: 'CI/CD & Automation',
    icon: Workflow,
    skills: [
      { name: 'GitHub Actions', slug: 'githubactions' },
      { name: 'Jenkins', slug: 'jenkins' },
      { name: 'GitLab CI', slug: 'gitlab' },
      { name: 'ArgoCD', slug: 'argo' },
    ]
  },
  {
    name: 'Monitoring',
    icon: Monitor,
    skills: [
      { name: 'Prometheus', slug: 'prometheus' },
      { name: 'Grafana', slug: 'grafana' },
      { name: 'Elasticsearch', slug: 'elastic' },
      { name: 'Datadog', slug: 'datadog' },
    ]
  },
  {
    name: 'DevOps Tools',
    icon: Settings,
    skills: [
      { name: 'Ansible', slug: 'ansible' },
      { name: 'Bash', slug: 'gnubash' },
      { name: 'Python', slug: 'python' },
      { name: 'Go', slug: 'go' },
    ]
  },
  {
    name: 'Security',
    icon: Shield,
    skills: [
      { name: 'HashiCorp Vault', slug: 'vault' },
      { name: 'Aqua Security', slug: 'aqua' },
      { name: 'Linux', slug: 'linux' },
      { name: 'NGINX', slug: 'nginx' },
    ]
  },
];

// Experience data
const experiences = [
  {
    company: 'TechCorp Inc.',
    role: 'Senior DevOps Engineer',
    period: '2022 - Present',
    description: 'Leading cloud infrastructure modernization and CI/CD pipeline optimization.',
    achievements: [
      'Reduced build times by 60% through pipeline optimization',
      'Implemented GitOps workflows achieving 99.9% deployment success rate',
      'Led migration to Kubernetes resulting in 40% infrastructure cost reduction',
    ],
    technologies: ['AWS', 'Kubernetes', 'Terraform', 'GitHub Actions', 'Prometheus'],
  },
  {
    company: 'StartupXYZ',
    role: 'DevOps Engineer',
    period: '2020 - 2022',
    description: 'Built scalable infrastructure from ground up for growing startup.',
    achievements: [
      'Designed multi-cloud architecture serving 1M+ users',
      'Implemented automated disaster recovery achieving RTO < 5 minutes',
      'Established security best practices reducing vulnerabilities by 75%',
    ],
    technologies: ['Azure', 'Docker', 'Jenkins', 'Ansible', 'Grafana'],
  },
  {
    company: 'Enterprise Solutions Ltd.',
    role: 'Site Reliability Engineer',
    period: '2018 - 2020',
    description: 'Ensured high availability and performance for critical systems.',
    achievements: [
      'Maintained 99.99% uptime for production systems',
      'Implemented monitoring alerts reducing MTTR by 50%',
      'Created self-healing infrastructure scripts',
    ],
    technologies: ['GCP', 'Kubernetes', 'Terraform', 'ELK', 'Datadog'],
  },
];

// Projects data with enhanced details
const projects = [
  {
    id: 1,
    name: 'Multi-Cloud Kubernetes Platform',
    category: 'Infrastructure',
    description: 'Built a unified Kubernetes platform spanning AWS, Azure, and GCP with centralized management.',
    situation: 'Company needed to migrate from monolithic infrastructure to cloud-native while maintaining high availability.',
    task: 'Design and implement a multi-cloud Kubernetes platform that could handle 10x traffic growth.',
    action: 'Implemented EKS, AKS, and GKE clusters with Crossplane for unified management. Created GitOps workflows with Flux for declarative infrastructure.',
    result: 'Achieved 99.95% uptime, reduced infrastructure costs by 40%, and enabled 50+ deployments per day.',
    metrics: [
      { label: 'Cost Reduction', value: '40%' },
      { label: 'Uptime', value: '99.95%' },
      { label: 'Deploy Frequency', value: '50x/day' },
    ],
    technologies: ['Kubernetes', 'Terraform', 'Crossplane', 'Flux', 'Prometheus'],
    github: 'https://github.com',
    featured: true,
  },
  {
    id: 2,
    name: 'CI/CD Pipeline Framework',
    category: 'Automation',
    description: 'Created a reusable CI/CD framework with automated testing, security scanning, and blue-green deployments.',
    situation: 'Development teams were spending too much time on manual deployments and code reviews.',
    task: 'Build a standardized CI/CD pipeline that could be reused across 20+ projects.',
    action: 'Developed GitHub Actions templates with integrated security scanning (Trivy, SonarQube), automated testing, and blue-green deployment strategies.',
    result: 'Reduced build times by 70%, achieved 98.5% success rate, and enabled sub-2-minute rollbacks.',
    metrics: [
      { label: 'Build Time', value: '-70%' },
      { label: 'Success Rate', value: '98.5%' },
      { label: 'Rollback Time', value: '< 2min' },
    ],
    technologies: ['GitHub Actions', 'Docker', 'SonarQube', 'Vault', 'ArgoCD'],
    github: 'https://github.com',
    featured: true,
  },
  {
    id: 3,
    name: 'Infrastructure as Code Library',
    category: 'IaC',
    description: 'Developed a comprehensive Terraform module library for rapid infrastructure provisioning.',
    situation: 'Teams were creating infrastructure manually, leading to inconsistencies and slow onboarding.',
    task: 'Create a library of reusable, tested Terraform modules.',
    action: 'Built 50+ Terraform modules with comprehensive testing (terratest), documentation, and versioning.',
    result: 'Achieved 90% reusability across projects, reduced provisioning time from days to minutes.',
    metrics: [
      { label: 'Modules', value: '50+' },
      { label: 'Reusability', value: '90%' },
      { label: 'Documentation', value: '100%' },
    ],
    technologies: ['Terraform', 'Python', 'AWS', 'Azure', 'Testing'],
    github: 'https://github.com',
    featured: true,
  },
  {
    id: 4,
    name: 'Observability Platform',
    category: 'Monitoring',
    description: 'Built centralized observability platform with custom metrics, logs, and tracing integration.',
    situation: 'Teams lacked visibility into application performance and had no standardized alerting.',
    task: 'Create a unified observability platform accessible to all teams.',
    action: 'Implemented Prometheus for metrics, Loki for logs, and Jaeger for tracing. Created custom dashboards and alert templates.',
    result: 'Reduced MTTR by 60%, achieved 100% coverage, and improved alert accuracy to 95%.',
    metrics: [
      { label: 'MTTR', value: '-60%' },
      { label: 'Coverage', value: '100%' },
      { label: 'Alert Accuracy', value: '95%' },
    ],
    technologies: ['Grafana', 'Prometheus', 'Loki', 'Jaeger', 'Elasticsearch'],
    github: 'https://github.com',
    featured: false,
  },
  {
    id: 5,
    name: 'Secret Management System',
    category: 'Security',
    description: 'Implemented enterprise secret management with automatic rotation and audit logging.',
    situation: 'Secrets were stored in environment variables and config files, creating security risks.',
    task: 'Implement centralized secret management with compliance requirements.',
    action: 'Deployed HashiCorp Vault with dynamic secrets, automatic rotation, and comprehensive audit logging.',
    result: 'Achieved A+ security score, sub-24-hour rotation, and 100% compliance.',
    metrics: [
      { label: 'Security Score', value: 'A+' },
      { label: 'Rotation Time', value: '< 24h' },
      { label: 'Compliance', value: '100%' },
    ],
    technologies: ['HashiCorp Vault', 'AWS Secrets', 'Kubernetes', 'Audit Logs'],
    github: 'https://github.com',
    featured: false,
  },
  {
    id: 6,
    name: 'Serverless Event Platform',
    category: 'Architecture',
    description: 'Designed event-driven architecture for real-time data processing at scale.',
    situation: 'Legacy monolithic system couldn\'t handle peak traffic and was expensive to maintain.',
    task: 'Redesign architecture to handle 10K events/second with minimal cost.',
    action: 'Implemented event-driven architecture using Lambda, Kinesis, DynamoDB, and EventBridge.',
    result: 'Achieved 10K/s throughput, sub-100ms latency, and 50% cost reduction.',
    metrics: [
      { label: 'Throughput', value: '10K/s' },
      { label: 'Latency', value: '< 100ms' },
      { label: 'Cost', value: '-50%' },
    ],
    technologies: ['AWS Lambda', 'Kinesis', 'DynamoDB', 'EventBridge', 'SQS'],
    github: 'https://github.com',
    featured: false,
  },
];

// Certifications with simple-icons badge keys
const certifications = [
  { name: 'AWS Solutions Architect Professional', issuer: 'Amazon Web Services', year: 2023, badgeSlug: 'amazonaws' },
  { name: 'Certified Kubernetes Administrator (CKA)', issuer: 'CNCF', year: 2023, badgeSlug: 'cncf' },
  { name: 'AWS DevOps Engineer Professional', issuer: 'Amazon Web Services', year: 2022, badgeSlug: 'amazonaws' },
  { name: 'HashiCorp Terraform Associate', issuer: 'HashiCorp', year: 2022, badgeSlug: 'terraform' },
  { name: 'Certified Kubernetes Security Specialist', issuer: 'CNCF', year: 2023, badgeSlug: 'cncf' },
  { name: 'Azure Solutions Architect Expert', issuer: 'Microsoft', year: 2021, badgeSlug: 'microsoftazure' },
];

// Eye icon component (using lucide Eye, kept for philosophy section compatibility)
function EyeIcon({ className = '' }: { className?: string }) {
  return <Eye className={className} />;
}

// simple-icon SVG helper
function SimpleIcon({ slug, color, size = 24, title }: { slug: string; color?: string; size?: number; title?: string }) {
  const icon = (si as unknown as Record<string, { path: string; hex: string }>)[`si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`];
  if (!icon) return <span className="text-slate-500 text-xs">{title || slug}</span>;
  const fill = color || `#${icon.hex}`;
  return (
    <svg role="img" viewBox="0 0 24 24" width={size} height={size} xmlns="http://www.w3.org/2000/svg" fill={fill}>
      {title && <title>{title}</title>}
      <path d={icon.path} />
    </svg>
  );
}

// Personal info
function TerminalBootLoader({ onComplete }: { onComplete: () => void }) {
  type BootLine = { text: string; type: 'info' | 'success' | 'warning' | 'error' };
  const [lines, setLines] = useState<BootLine[]>([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const bootSequence: BootLine[] = [
    { text: '[BOOT] Initializing system...', type: 'info' },
    { text: '[BOOT] Loading kernel modules...', type: 'info' },
    { text: '[OK] Cloud provider modules loaded', type: 'success' },
    { text: '[OK] Container runtime initialized', type: 'success' },
    { text: '[BOOT] Mounting volumes...', type: 'info' },
    { text: '[OK] /dev/sda1 mounted on /', type: 'success' },
    { text: '[OK] /dev/sda2 mounted on /home', type: 'success' },
    { text: '[BOOT] Starting services...', type: 'info' },
    { text: '[OK] Docker daemon started', type: 'success' },
    { text: '[OK] Kubernetes kubelet started', type: 'success' },
    { text: '[OK] Prometheus metrics exporter started', type: 'success' },
    { text: '[BOOT] Network configuration...', type: 'info' },
    { text: '[OK] WireGuard VPN interface configured', type: 'success' },
    { text: '[OK] DNS resolver (Pi-hole) active', type: 'success' },
    { text: '[BOOT] Loading portfolio assets...', type: 'info' },
    { text: '[OK] All systems operational', type: 'success' },
    { text: '', type: 'info' },
    { text: `${personalInfo.name}@portfolio:~$ ./init.sh`, type: 'info' },
    { text: 'Welcome to my DevOps portfolio!', type: 'success' },
  ];

  useEffect(() => {
    if (currentLine < bootSequence.length) {
      const timer = setTimeout(() => {
        setLines(prev => [...prev, bootSequence[currentLine]]);
        setCurrentLine(prev => prev + 1);
      }, currentLine === 0 ? 800 : 150);
      return () => clearTimeout(timer);
    } else if (!isFinished) {
      const timer = setTimeout(() => {
        setIsFinished(true);
        setTimeout(onComplete, 500);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentLine, isFinished, onComplete]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'text-devops-success';
      case 'warning': return 'text-devops-orange';
      case 'error': return 'text-red-500';
      default: return 'text-slate-400';
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-devops-bg flex items-center justify-center"
      >
        <div className="w-full max-w-2xl mx-4">
          <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700 terminal-glow">
            <div className="bg-slate-800 px-4 py-2 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="ml-4 text-slate-400 text-sm font-mono">bootSequence.sh</span>
            </div>
            <div className="p-6 font-mono text-sm min-h-[400px] max-h-[80vh] overflow-y-auto">
              {lines.map((line, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`${getTypeColor(line.type)} mb-1`}
                >
                  {line.text}
                </motion.div>
              ))}
              {!isFinished && (
                <span className="animate-pulse text-devops-accent">_</span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Terminal component
function TerminalComponent() {
  type TerminalLine = { prefix: string; text: string; color: string };
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  const terminalLines: TerminalLine[] = [
    { prefix: 'user@devops:~$', text: 'whoami', color: 'text-devops-success' },
    { prefix: '', text: `${personalInfo.title}`, color: 'text-white' },
    { prefix: 'user@devops:~$', text: 'cat skills.txt', color: 'text-devops-success' },
    { prefix: '', text: '> Cloud Infrastructure', color: 'text-devops-accent' },
    { prefix: '', text: '> Container Orchestration', color: 'text-devops-accent' },
    { prefix: '', text: '> CI/CD Automation', color: 'text-devops-accent' },
    { prefix: '', text: '> Site Reliability', color: 'text-devops-accent' },
    { prefix: 'user@devops:~$', text: 'echo $STATUS', color: 'text-devops-success' },
    { prefix: '', text: personalInfo.availability, color: 'text-devops-orange' },
    { prefix: 'user@devops:~$', text: 'tail -f /var/log/career', color: 'text-devops-success' },
  ];

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(!showCursor);
    }, 530);
    return () => clearInterval(cursorInterval);
  }, [showCursor]);

  useEffect(() => {
    if (currentLine < terminalLines.length) {
      const timer = setTimeout(() => {
        setLines(prev => [...prev, terminalLines[currentLine]]);
        setCurrentLine(prev => prev + 1);
      }, currentLine === 0 ? 500 : 300);
      return () => clearTimeout(timer);
    }
  }, [currentLine, terminalLines.length]);

  return (
    <div className="bg-slate-900 rounded-lg overflow-hidden terminal-glow border border-slate-700">
      <div className="bg-slate-800 px-4 py-2 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <div className="w-3 h-3 rounded-full bg-yellow-500" />
        <div className="w-3 h-3 rounded-full bg-green-500" />
        <span className="ml-4 text-slate-400 text-sm font-mono">bash — 80×24</span>
      </div>
      <div className="p-4 min-h-[280px] font-mono text-sm">
        {lines.map((line, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-1"
          >
            {line.prefix && (
              <span className="text-devops-success mr-2">{line.prefix}</span>
            )}
            <span className={line.color}>{line.text}</span>
          </motion.div>
        ))}
        {currentLine < terminalLines.length && (
          <div className="flex items-center">
            <span className="text-devops-success mr-2">user@devops:~$</span>
            <span className={showCursor ? 'inline-block w-2 h-4 bg-devops-accent' : 'hidden'} />
          </div>
        )}
      </div>
    </div>
  );
}

// Navigation component
function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'About', href: '#about' },
    { name: 'Philosophy', href: '#philosophy' },
    { name: 'Skills', href: '#skills' },
    { name: 'Experience', href: '#experience' },
    { name: 'Projects', href: '#projects' },
    { name: 'Homelab', href: '#homelab' },
    { name: 'Blog', href: '/blog', external: true },
    { name: 'Runbooks', href: '/runbooks', external: true },
    { name: 'Certs', href: '#certs' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${isScrolled ? 'glass-nav py-3' : 'py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <a href="#" className="flex items-center gap-2 text-devops-accent font-mono text-xl font-bold">
            <Terminal size={24} />
            <span className="hidden sm:inline">DevOps<span className="text-white">.engineer</span></span>
          </a>

          <div className="hidden lg:flex items-center gap-4">
            {navItems.map((item) => (
              item.external ? (
                <Link
                  key={item.name}
                  to={item.href}
                  className="text-slate-300 hover:text-devops-accent transition-colors text-sm font-medium"
                >
                  {item.name}
                </Link>
              ) : (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-slate-300 hover:text-devops-accent transition-colors text-sm font-medium"
                >
                  {item.name}
                </a>
              )
            ))}
            <div className="flex items-center gap-3">
              <a
                href={personalInfo.resumeUrl}
                className="border border-slate-600 text-slate-300 px-3 py-1.5 rounded-lg text-sm hover:border-devops-accent hover:text-devops-accent transition-colors flex items-center gap-2"
              >
                <Download size={14} />
                Resume
              </a>
              <a
                href="#contact"
                className="bg-devops-accent text-slate-900 px-4 py-2 rounded-lg font-semibold hover:bg-devops-accent/90 transition-colors flex items-center gap-2"
              >
                Hire Me
              </a>
            </div>
          </div>

          <button
            className="lg:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="lg:hidden mt-4 pb-4"
            >
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="block py-2 text-slate-300 hover:text-devops-accent"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </a>
              ))}
              <div className="flex gap-3 mt-4">
                <a
                  href={personalInfo.resumeUrl}
                  className="flex-1 border border-slate-600 text-center text-slate-300 px-4 py-2 rounded-lg text-sm"
                >
                  <Download size={14} className="inline mr-2" />
                  Resume
                </a>
                <a
                  href="#contact"
                  className="flex-1 bg-devops-accent text-center text-slate-900 px-4 py-2 rounded-lg font-semibold"
                >
                  Hire Me
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}

// Hero section
function Hero() {
  return (
    <section id="about" className="min-h-screen pt-24 pb-16 flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Status badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-devops-success/10 text-devops-success rounded-full text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-devops-success animate-pulse" />
                {personalInfo.availability}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 text-slate-400 rounded-full text-xs">
                <MapPin size={12} />
                {personalInfo.location}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 text-slate-400 rounded-full text-xs">
                <Clock size={12} />
                {personalInfo.timezone}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              Hi, I'm <span className="gradient-text">{personalInfo.name}</span>
            </h1>
            <p className="text-xl text-slate-400 mb-6 max-w-xl">
              {personalInfo.tagline}
            </p>

            <div className="flex flex-wrap gap-4 mb-8">
              <a
                href="#projects"
                className="bg-devops-accent text-slate-900 px-6 py-3 rounded-lg font-semibold hover:bg-devops-accent/90 transition-colors flex items-center gap-2"
              >
                View Projects
                <ArrowRight size={18} />
              </a>
              <a
                href="#contact"
                className="border border-devops-accent text-devops-accent px-6 py-3 rounded-lg font-semibold hover:bg-devops-accent/10 transition-colors"
              >
                Contact Me
              </a>
            </div>

            <div className="flex items-center gap-4">
              <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                <Github size={24} />
              </a>
              <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                <Linkedin size={24} />
              </a>
              <a href={`mailto:${personalInfo.email}`} className="text-slate-400 hover:text-white transition-colors">
                <Mail size={24} />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <TerminalComponent />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Philosophy section
function Philosophy() {
  return (
    <section id="philosophy" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            DevOps <span className="gradient-text">Philosophy</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Core principles that guide my approach to building and operating reliable systems.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {philosophy.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-devops-accent/50 transition-colors group"
            >
              <div className="p-3 bg-devops-accent/10 rounded-lg inline-block mb-4 group-hover:bg-devops-accent/20 transition-colors">
                <item.icon className="text-devops-accent" size={24} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-slate-400 text-sm">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Skills section — brand icon badges
function Skills() {
  return (
    <section id="skills" className="py-20 bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Technical <span className="gradient-text">Skills</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            A comprehensive toolkit built over years of working with cloud-native technologies.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skillCategories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-devops-accent/50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-devops-accent/10 rounded-lg">
                  <category.icon className="text-devops-accent" size={24} />
                </div>
                <h3 className="text-lg font-semibold">{category.name}</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {category.skills.map((skill) => (
                  <div key={skill.name}
                    className="flex items-center gap-2.5 p-2.5 bg-slate-900/60 rounded-lg border border-slate-700/50 hover:border-devops-accent/30 transition-colors group"
                  >
                    <div className="w-6 h-6 flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                      <SimpleIcon slug={skill.slug} size={24} title={skill.name} />
                    </div>
                    <span className="text-sm text-slate-300 truncate">{skill.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Experience section
function Experience() {
  return (
    <section id="experience" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Work <span className="gradient-text">Experience</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Building and scaling infrastructure across multiple organizations.
          </p>
        </motion.div>

        <div className="relative">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-devops-accent via-devops-purple to-transparent" />

          <div className="space-y-12">
            {experiences.map((exp, index) => (
              <motion.div
                key={exp.company}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`relative flex flex-col md:flex-row gap-8 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
              >
                <div className="md:w-1/2">
                  <div className={`bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-devops-accent/50 transition-colors ${index % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <div className="flex items-center gap-2 text-devops-accent mb-2 justify-start">
                      <Briefcase size={18} />
                      <span className="font-semibold">{exp.role}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">{exp.company}</h3>
                    <p className="text-slate-400 text-sm mb-4">{exp.period}</p>
                    <p className="text-slate-300 mb-4">{exp.description}</p>
                    <ul className="space-y-2 mb-4">
                      {exp.achievements.map((achievement, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                          <ChevronRight size={16} className="text-devops-success flex-shrink-0 mt-0.5" />
                          <span>{achievement}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2 justify-start">
                      {exp.technologies.map((tech) => (
                        <span key={tech} className="px-3 py-1 bg-slate-700/50 rounded-full text-xs text-devops-accent">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-4 h-4 bg-devops-accent rounded-full border-4 border-slate-900 z-10" />
                <div className="md:w-1/2" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Enhanced Project card with STAR method
function ProjectCard({ project, index }: { project: typeof projects[0], index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="bg-slate-800/50 rounded-xl overflow-hidden border border-slate-700 hover:border-devops-accent/50 transition-all duration-300 group"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className="text-xs font-mono text-devops-accent mb-2 inline-block">
              {project.category}
            </span>
            <h3 className="text-xl font-bold group-hover:text-devops-accent transition-colors">
              {project.name}
            </h3>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-2 bg-slate-700/50 rounded-lg hover:bg-devops-accent/20 transition-colors"
            >
              <FileText size={20} />
            </button>
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-slate-700/50 rounded-lg hover:bg-devops-accent/20 transition-colors"
            >
              <Github size={20} />
            </a>
          </div>
        </div>

        <p className="text-slate-400 text-sm mb-4">{project.description}</p>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          {project.metrics.map((metric) => (
            <div key={metric.label} className="text-center">
              <div className="text-lg font-bold text-devops-accent">{metric.value}</div>
              <div className="text-xs text-slate-500">{metric.label}</div>
            </div>
          ))}
        </div>

        {/* STAR Method Expansion */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-slate-700 space-y-3">
                <div>
                  <h4 className="text-xs font-semibold text-devops-purple mb-1">SITUATION</h4>
                  <p className="text-xs text-slate-400">{project.situation}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-devops-accent mb-1">TASK</h4>
                  <p className="text-xs text-slate-400">{project.task}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-devops-success mb-1">ACTION</h4>
                  <p className="text-xs text-slate-400">{project.action}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-devops-orange mb-1">RESULT</h4>
                  <p className="text-xs text-slate-400">{project.result}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Architecture diagram */}
        <div className="architecture-diagram rounded-lg p-4 mb-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-devops-accent/5 to-devops-purple/5" />
          <div className="relative flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span className="flex items-center gap-1">
              <Layers3 size={12} className="text-devops-accent" />
              Pipeline Flow
            </span>
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-devops-accent hover:underline"
            >
              {expanded ? 'Hide' : 'Show'} Details
            </button>
          </div>
          <svg className="w-full h-8" viewBox="0 0 200 24">
            <defs>
              <linearGradient id={`grad-${project.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
            </defs>
            <circle cx="16" cy="12" r="6" fill="#38bdf8" />
            <circle cx="52" cy="12" r="6" fill="#60a5fa" />
            <circle cx="88" cy="12" r="6" fill="#a78bfa" />
            <circle cx="124" cy="12" r="6" fill="#c084fc" />
            <circle cx="160" cy="12" r="6" fill="#4ade80" />
            <circle cx="184" cy="12" r="4" fill="#4ade80" />
            <line x1="22" y1="12" x2="46" y2="12" stroke={`url(#grad-${project.id})`} strokeWidth="2" strokeDasharray="3" className="pipeline-animated" />
            <line x1="58" y1="12" x2="82" y2="12" stroke={`url(#grad-${project.id})`} strokeWidth="2" strokeDasharray="3" className="pipeline-animated" />
            <line x1="94" y1="12" x2="118" y2="12" stroke={`url(#grad-${project.id})`} strokeWidth="2" strokeDasharray="3" className="pipeline-animated" />
            <line x1="130" y1="12" x2="154" y2="12" stroke={`url(#grad-${project.id})`} strokeWidth="2" strokeDasharray="3" className="pipeline-animated" />
            <line x1="166" y1="12" x2="178" y2="12" stroke={`url(#grad-${project.id})`} strokeWidth="2" strokeDasharray="3" className="pipeline-animated" />
          </svg>
        </div>

        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span key={tech} className="px-2 py-1 bg-slate-700/30 rounded text-xs text-slate-400">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Projects section
function Projects() {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'Infrastructure', 'Automation', 'IaC', 'Monitoring', 'Security', 'Architecture'];

  const filteredProjects = filter === 'All'
    ? projects
    : projects.filter(p => p.category === filter);

  return (
    <section id="projects" className="py-20 bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Featured <span className="gradient-text">Projects</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Real-world solutions demonstrating infrastructure automation, cloud architecture, and DevOps best practices.
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === category
                  ? 'bg-devops-accent text-slate-900'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

// Homelab section
function Homelab() {
  return (
    <section id="homelab" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Home<span className="gradient-text">Lab</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            A personal infrastructure for learning, testing, and experimenting with emerging technologies.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Specs */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-slate-800/50 rounded-xl p-6 border border-slate-700"
          >
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ServerIcon className="text-devops-accent" size={20} />
              Hardware Specs
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {homelab.specs.map((spec) => (
                <div key={spec.label} className="bg-slate-900/50 rounded-lg p-3">
                  <div className="text-xs text-slate-500 mb-1">{spec.label}</div>
                  <div className="text-sm font-medium">{spec.value}</div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-3">Infrastructure Diagram</h4>
              <svg className="w-full h-40" viewBox="0 0 300 120">
                {/* Internet */}
                <rect x="10" y="45" width="40" height="30" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                <text x="30" y="65" textAnchor="middle" fill="#38bdf8" fontSize="8">Internet</text>

                {/* Router */}
                <rect x="70" y="45" width="40" height="30" rx="4" fill="#1e293b" stroke="#a78bfa" strokeWidth="1" />
                <text x="90" y="65" textAnchor="middle" fill="#a78bfa" fontSize="8">Router</text>

                {/* Pi-hole */}
                <rect x="130" y="20" width="50" height="25" rx="4" fill="#1e293b" stroke="#4ade80" strokeWidth="1" />
                <text x="155" y="36" textAnchor="middle" fill="#4ade80" fontSize="7">Pi-hole</text>

                {/* Main Server */}
                <rect x="130" y="55" width="50" height="35" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <text x="155" y="72" textAnchor="middle" fill="#38bdf8" fontSize="8">k3s Master</text>
                <text x="155" y="82" textAnchor="middle" fill="#64748b" fontSize="6">8GB RAM</text>

                {/* Worker Nodes */}
                <rect x="200" y="35" width="40" height="25" rx="4" fill="#1e293b" stroke="#a78bfa" strokeWidth="1" />
                <text x="220" y="50" textAnchor="middle" fill="#a78bfa" fontSize="7">Node 1</text>

                <rect x="200" y="70" width="40" height="25" rx="4" fill="#1e293b" stroke="#a78bfa" strokeWidth="1" />
                <text x="220" y="85" textAnchor="middle" fill="#a78bfa" fontSize="7">Node 2</text>

                <rect x="200" y="105" width="40" height="25" rx="4" fill="#1e293b" stroke="#a78bfa" strokeWidth="1" strokeDasharray="3" />
                <text x="220" y="120" textAnchor="middle" fill="#64748b" fontSize="7">Node 3</text>

                {/* NAS */}
                <rect x="260" y="55" width="35" height="35" rx="4" fill="#1e293b" stroke="#f472b6" strokeWidth="1" />
                <text x="277" y="72" textAnchor="middle" fill="#f472b6" fontSize="8">NAS</text>
                <text x="277" y="82" textAnchor="middle" fill="#64748b" fontSize="6">4TB</text>

                {/* Lines */}
                <line x1="50" y1="60" x2="70" y2="60" stroke="#38bdf8" strokeWidth="1" />
                <line x1="110" y1="60" x2="130" y2="60" stroke="#38bdf8" strokeWidth="1" />
                <line x1="155" y1="45" x2="155" y2="55" stroke="#4ade80" strokeWidth="1" />
                <line x1="180" y1="60" x2="200" y2="60" stroke="#a78bfa" strokeWidth="1" />
                <line x1="180" y1="75" x2="200" y2="75" stroke="#a78bfa" strokeWidth="1" />
                <line x1="180" y1="90" x2="200" y2="90" stroke="#a78bfa" strokeWidth="1" />
                <line x1="155" y1="90" x2="155" y2="100" stroke="#f472b6" strokeWidth="1" />
                <line x1="155" y1="100" x2="260" y2="100" stroke="#f472b6" strokeWidth="1" />
                <line x1="260" y1="72" x2="295" y2="72" stroke="#f472b6" strokeWidth="1" />
              </svg>
            </div>
          </motion.div>

          {/* Services */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-slate-800/50 rounded-xl p-6 border border-slate-700"
          >
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <CheckCircle2 className="text-devops-success" size={20} />
              Running Services
            </h3>
            <div className="space-y-3">
              {homelab.services.map((service) => (
                <div key={service.name} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <service.icon size={18} className="text-devops-accent" />
                    <span className="text-sm">{service.name}</span>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs text-devops-success">
                    <Circle size={8} fill="currentColor" className="animate-pulse" />
                    {service.status}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-6 text-sm text-slate-400">
              {homelab.description}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Blog section — links to /blog page
function Blog() {
  return (
    <section id="blog" className="py-20 bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Latest <span className="gradient-text">Posts</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Technical articles on DevOps, cloud architecture, and infrastructure engineering.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {blogPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-devops-accent/50 transition-colors group"
            >
              <Link to={`/blog/${post.slug}`} className="block">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="text-lg font-semibold mb-2 group-hover:text-devops-accent transition-colors">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-400 mb-4">{post.excerpt}</p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="px-2 py-1 bg-slate-700/30 rounded text-xs text-slate-400">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            </motion.article>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link to="/blog" className="inline-flex items-center gap-2 text-devops-accent hover:underline">
            <BookOpen size={18} />
            View all posts
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// Certifications section with simple-icons
function Certifications() {
  return (
    <section id="certs" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Certifications &amp; <span className="gradient-text">Badges</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Industry-recognized credentials validating cloud and DevOps expertise.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {certifications.map((cert, index) => (
            <motion.div
              key={cert.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 hover:border-devops-accent/50 transition-colors text-center group cursor-pointer"
            >
              <div className="w-16 h-16 mx-auto mb-3 bg-slate-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform p-3">
                <SimpleIcon slug={cert.badgeSlug} size={36} title={cert.issuer} />
              </div>
              <h3 className="text-sm font-semibold mb-1 line-clamp-2">{cert.name}</h3>
              <p className="text-xs text-slate-500">{cert.issuer}</p>
              <p className="text-xs text-devops-accent mt-1">{cert.year}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Contact section
function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const copyEmail = () => {
    navigator.clipboard.writeText(personalInfo.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="py-20 bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Get In <span className="gradient-text">Touch</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Ready to discuss your next project or opportunity? Let's connect.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-devops-accent/10 rounded-lg">
                  <Mail className="text-devops-accent" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Email</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono">{personalInfo.email}</span>
                    <button onClick={copyEmail} className="p-1 hover:bg-slate-700 rounded transition-colors" title="Copy email">
                      {copied ? <Check size={16} className="text-devops-success" /> : <Copy size={16} className="text-slate-400" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-devops-purple/10 rounded-lg">
                  <Globe className="text-devops-purple" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Location</h3>
                  <p className="text-slate-400">{personalInfo.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-devops-success/10 rounded-lg">
                  <Network className="text-devops-success" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Availability</h3>
                  <p className="text-devops-success">{personalInfo.availability}</p>
                </div>
              </div>

              <div className="pt-4">
                <h3 className="font-semibold mb-4">Connect</h3>
                <div className="flex gap-4">
                  <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="p-3 bg-slate-800 rounded-lg hover:bg-devops-accent/20 transition-colors">
                    <Github size={24} />
                  </a>
                  <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="p-3 bg-slate-800 rounded-lg hover:bg-devops-accent/20 transition-colors">
                    <Linkedin size={24} />
                  </a>
                  <a href={`mailto:${personalInfo.email}`} className="p-3 bg-slate-800 rounded-lg hover:bg-devops-accent/20 transition-colors">
                    <Mail size={24} />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">Name</label>
                <input type="text" id="name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent transition-colors" placeholder="Your name" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">Email</label>
                <input type="email" id="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent transition-colors" placeholder="your@email.com" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">Message</label>
                <textarea id="message" required rows={5} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-devops-accent transition-colors resize-none" placeholder="Tell me about your project..." />
              </div>
              <button type="submit" className="w-full bg-devops-accent text-slate-900 py-3 rounded-lg font-semibold hover:bg-devops-accent/90 transition-colors flex items-center justify-center gap-2">
                {submitted ? (<><Check size={20} /> Message Sent!</>) : (<><Send size={20} /> Send Message</>)}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Footer component with system status
function Footer() {
  const [uptime, setUptime] = useState('99.9%');

  useEffect(() => {
    // Simulated uptime (in real scenario, this would come from an API)
    setUptime('99.9%');
  }, []);

  return (
    <footer className="py-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Terminal size={20} />
            <span className="font-mono">{personalInfo.name}.dev</span>
          </div>
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} {personalInfo.name}. Built with passion for automation.
          </p>
          <div className="flex items-center gap-4 text-slate-500 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-devops-success animate-pulse" />
              <span>System Status: {uptime}</span>
            </div>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-1">
              <Hash size={14} />
              <span className="font-mono text-xs">v1.0.0</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Send icon (lucide-react version already imported)

// Main App component
function App() {
  const [showBootLoader, setShowBootLoader] = useState(true);

  useEffect(() => {
    // Check if boot animation should show
    const hasSeenBoot = sessionStorage.getItem('hasSeenBoot');
    if (hasSeenBoot) {
      setShowBootLoader(false);
    }
  }, []);

  const handleBootComplete = () => {
    sessionStorage.setItem('hasSeenBoot', 'true');
    setShowBootLoader(false);
  };

  return (
    <div className="min-h-screen bg-devops-bg">
      <AnimatePresence>
        {showBootLoader && <TerminalBootLoader onComplete={handleBootComplete} />}
      </AnimatePresence>
      <Navigation />
      <Hero />
      <Philosophy />
      <Skills />
      <Experience />
      <Projects />
      <Homelab />
      <Blog />
      <Certifications />
      <Contact />
      <Footer />
    </div>
  );
}

export default App;
