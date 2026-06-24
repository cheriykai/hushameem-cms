FROM node:24-alpine

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/app/data \
    SEED_DATA_DIR=/app/seed-data

COPY package.json ./
COPY server.js ./
COPY public ./public
COPY data ./data
COPY data ./seed-data

EXPOSE 3000

CMD ["node", "server.js"]
