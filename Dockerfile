# Stage 1: Build the Vite/React app
FROM node:20-alpine AS builder

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy dependency manifests first (cache layer)
COPY package.json pnpm-lock.yaml .npmrc ./

# Install dependencies
RUN pnpm install

# Copy only source files needed for the build (distroless-style)
COPY index.html ./
COPY vite.config.ts ./
COPY tsconfig.json tsconfig.app.json tsconfig.node.json ./
COPY postcss.config.js tailwind.config.js ./
COPY components.json ./
COPY src/ ./src/
COPY public/ ./public/

# Build static assets
RUN pnpm run build

# Stage 2: Serve with Nginx on port 80
FROM nginx:alpine

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx site config
COPY nginx/app.conf /etc/nginx/conf.d/app.conf

# Copy only the built output from the builder stage (minimal final image)
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
