# Railway / Docker: API service (context = restaurant-pos/)
FROM node:22-bookworm-slim

WORKDIR /app

# Install backend deps first (better layer cache)
COPY backend/package.json backend/package-lock.json ./backend/
RUN cd backend && npm ci

# Backend code + shared seed data used by memory DB / seed scripts
COPY backend ./backend
COPY src/data ./src/data
COPY src/types ./src/types

WORKDIR /app/backend

ENV NODE_ENV=production
ENV USE_MEMORY_DB=true
ENV PORT=5000

EXPOSE 5000

CMD ["npm", "run", "start"]
