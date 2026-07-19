FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV NODE_ENV=production
ENV USE_MEMORY_DB=true
ENV PORT=5000

EXPOSE 5000

CMD ["npm", "run", "start"]
