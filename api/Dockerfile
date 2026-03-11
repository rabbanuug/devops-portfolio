# Stage 1: Dependencies & Build
FROM node:20-alpine AS builder
WORKDIR /app

# Install dev dependencies to build TypeScript
COPY package*.json ./
RUN npm install

# Copy source and build
COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build
RUN cp -r src/db/migrations dist/db/migrations

# Remove devDependencies and keep only production dependencies
RUN npm prune --production

# Stage 2: Minimal Runtime
FROM node:20-alpine
WORKDIR /app

# Run as non-root user for security
RUN chown node:node /app
USER node

# Copy built artifacts and production node_modules from builder
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package*.json ./

# Create uploads directory (owned by node user)
RUN mkdir -p /app/uploads

EXPOSE 3000
CMD ["node", "dist/index.js"]
