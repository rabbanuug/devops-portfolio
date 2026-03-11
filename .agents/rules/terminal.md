---
trigger: model_decision
description: description: The agent is allowed to run the commands in the Allowlist below, including chained commands (using &&) composed of these allowed binaries, without asking for permission.
---

# Terminal Allowlist

**Node / Package Management**
- `npm install *`
- `npm run build`
- `npm run dev`
- `npm run lint`
- `npm run typecheck`

**Docker**
- `docker ps`
- `docker ps -a`
- `docker compose ps`
- `docker compose ps *`
- `docker compose logs *`
- `docker compose config`
- `docker inspect *`
- `docker images`
- `docker stats`
- `docker volume ls`
- `docker network ls`

**Filesystem**
- `ls *`
- `cat *`
- `pwd`
- `find * -name *`
- `tree *`
- `wc -l *`
- `head *`
- `tail *`
- `diff * *`
- `grep -r * *`

**Database (read-only)**
- `psql -c "SELECT * FROM posts LIMIT *"`
- `psql -c "SELECT * FROM experience"`
- `psql -c "SELECT * FROM certifications"`
- `psql -c "\dt"` — list tables
- `psql -c "\d *"` — describe table schema

**Redis (read-only)**
- `redis-cli KEYS *`
- `redis-cli TTL *`
- `redis-cli GET *`
- `redis-cli INFO`
- `redis-cli DBSIZE`

**TypeScript / Build**
- `npx tsc --noEmit`
- `npx tsc --version`

**Git (read-only)**
- `git status`
- `git log --oneline *`
- `git diff *`
- `git branch`
- `git remote -v`

---

# Critical Restrictions (Hard Blocks)
- **Data Destruction:** Any command containing `DROP`, `TRUNCATE`, `DELETE`, or `rm -rf`.
- **Infrastructure State:** `terraform apply` and `terraform destroy`.
- **Credential Leakage:** Never `cat` or `grep` files named `.env` or containing `secrets`.
- **Environment Mutation:** Any `docker compose up/down/restart` requires confirmation to prevent service downtime during analysis.



# Restrictions
- **Mandatory Confirmation:** `terraform apply`, `terraform destroy`, and any `rm -rf` command.
- **Security:** Do not auto-execute commands containing `curl | bash` or redirection to system-critical files (e.g., `/etc/`).