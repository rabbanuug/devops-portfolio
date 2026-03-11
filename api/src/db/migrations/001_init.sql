-- Migration: 001_init.sql
-- Run once on first startup

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Posts (blog + runbooks)
CREATE TABLE IF NOT EXISTS posts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  excerpt     TEXT,
  body        TEXT NOT NULL,
  cover_image TEXT,                        -- UUID-based unique filename stored in /uploads
  tags        TEXT[] DEFAULT '{}',
  type        TEXT NOT NULL DEFAULT 'blog', -- 'blog' | 'runbook'
  visibility  TEXT NOT NULL DEFAULT 'public', -- 'public' | 'private'
  read_time   INT,                          -- in minutes (auto-calculated)
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Experience entries
CREATE TABLE IF NOT EXISTS experience (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company      TEXT NOT NULL,
  role         TEXT NOT NULL,
  period       TEXT NOT NULL,
  description  TEXT,
  achievements TEXT[] DEFAULT '{}',
  technologies TEXT[] DEFAULT '{}',
  sort_order   INT DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Certifications
CREATE TABLE IF NOT EXISTS certifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  issuer     TEXT NOT NULL,
  year       INT,
  badge_key  TEXT,   -- simple-icons key e.g. 'amazonaws', 'cncf', 'hashicorp'
  sort_order INT DEFAULT 0
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS posts_updated_at ON posts;
CREATE TRIGGER posts_updated_at BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();

DROP TRIGGER IF EXISTS experience_updated_at ON experience;
CREATE TRIGGER experience_updated_at BEFORE UPDATE ON experience
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();

-- Seed: sample experience
INSERT INTO experience (company, role, period, description, achievements, technologies, sort_order) VALUES
('TechCorp Inc.', 'Senior DevOps Engineer', '2022 - Present',
  'Leading cloud infrastructure modernization and CI/CD pipeline optimization.',
  ARRAY['Reduced build times by 60% through pipeline optimization',
        'Implemented GitOps workflows achieving 99.9% deployment success rate',
        'Led migration to Kubernetes resulting in 40% infrastructure cost reduction'],
  ARRAY['AWS','Kubernetes','Terraform','GitHub Actions','Prometheus'], 1),
('StartupXYZ', 'DevOps Engineer', '2020 - 2022',
  'Built scalable infrastructure from ground up for growing startup.',
  ARRAY['Designed multi-cloud architecture serving 1M+ users',
        'Implemented automated disaster recovery achieving RTO < 5 minutes',
        'Established security best practices reducing vulnerabilities by 75%'],
  ARRAY['Azure','Docker','Jenkins','Ansible','Grafana'], 2),
('Enterprise Solutions Ltd.', 'Site Reliability Engineer', '2018 - 2020',
  'Ensured high availability and performance for critical systems.',
  ARRAY['Maintained 99.99% uptime for production systems',
        'Implemented monitoring alerts reducing MTTR by 50%',
        'Created self-healing infrastructure scripts'],
  ARRAY['GCP','Kubernetes','Terraform','ELK','Datadog'], 3)
ON CONFLICT DO NOTHING;

-- Seed: certifications
INSERT INTO certifications (name, issuer, year, badge_key, sort_order) VALUES
('AWS Solutions Architect Professional', 'Amazon Web Services', 2023, 'amazonaws', 1),
('Certified Kubernetes Administrator (CKA)', 'CNCF', 2023, 'cncf', 2),
('AWS DevOps Engineer Professional', 'Amazon Web Services', 2022, 'amazonaws', 3),
('HashiCorp Terraform Associate', 'HashiCorp', 2022, 'hashicorp', 4),
('Certified Kubernetes Security Specialist (CKS)', 'CNCF', 2023, 'cncf', 5),
('Azure Solutions Architect Expert', 'Microsoft', 2021, 'microsoftazure', 6)
ON CONFLICT DO NOTHING;

-- Seed: sample blog posts
INSERT INTO posts (title, slug, excerpt, body, tags, type, visibility, read_time) VALUES
('Zero-Downtime Deployments: Lessons Learned from Production',
 'zero-downtime-deployments',
 'After managing hundreds of deployments, here are the key strategies that actually work for achieving zero-downtime releases.',
 '# Zero-Downtime Deployments

After managing hundreds of deployments in production, here are the strategies that **actually work**.

## Blue-Green Deployments

The classic pattern: run two identical environments, switch traffic atomically.

```yaml
# ArgoCD rollout example
strategy:
  blueGreen:
    activeService: my-app-active
    previewService: my-app-preview
    autoPromotionEnabled: false
```

## Rolling Updates with Readiness Probes

Kubernetes rolling updates only succeed when readiness probes pass...

## Key Lessons

1. Always have a rollback plan
2. Test your rollback before you need it
3. Monitor during the deployment window
',
 ARRAY['Kubernetes','GitOps','Best Practices'], 'blog', 'public', 8),

('Building a Self-Healing Infrastructure with Kubernetes',
 'self-healing-infrastructure',
 'How to implement liveness probes, readiness checks, and custom controllers to create truly autonomous systems.',
 '# Self-Healing Infrastructure

Kubernetes gives you the building blocks. Here''s how to wire them together properly.

## Liveness vs Readiness Probes

```yaml
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5
```

## Pod Disruption Budgets

Never let rolling updates take down all your pods at once...
',
 ARRAY['Kubernetes','Automation','SRE'], 'blog', 'public', 12)
ON CONFLICT DO NOTHING;
