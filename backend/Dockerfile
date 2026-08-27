FROM node:22-slim
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json ./apps/backend/package.json
RUN pnpm install --frozen-lockfile

COPY . .

WORKDIR /app/apps/backend
RUN pnpm build

WORKDIR /app/apps/backend/.medusa/server
RUN npm install --omit=dev

ENV NODE_ENV=production
EXPOSE 9000
CMD ["pnpm", "start"]
