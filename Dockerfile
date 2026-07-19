# Railway: build from repo root (Fyp/)
FROM node:22-bookworm-slim

WORKDIR /app

COPY restaurant-pos/backend/package.json restaurant-pos/backend/package-lock.json ./backend/
RUN cd backend && npm ci

COPY restaurant-pos/backend ./backend
COPY restaurant-pos/src/data ./src/data
COPY restaurant-pos/src/types ./src/types

WORKDIR /app/backend

ENV NODE_ENV=production
ENV USE_MEMORY_DB=true
ENV PORT=5000

EXPOSE 5000

CMD ["npm", "run", "start"]
