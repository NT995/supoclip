FROM node:22-alpine AS builder

WORKDIR /app

# Install system dependencies for sharp and ffmpeg
RUN apk add --no-cache python3 make g++ ffmpeg

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npx prisma generate
RUN npm run build

# Production stage
FROM node:22-alpine

WORKDIR /app

RUN apk add --no-cache ffmpeg

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma

# Create data directories
RUN mkdir -p /app/data/uploads /app/data/clips /app/data/temp /app/fonts

EXPOSE 3001

CMD ["node", "dist/main.js"]
