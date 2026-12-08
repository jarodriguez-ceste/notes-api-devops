FROM node:24-alpine

WORKDIR /app

# Primero solo los manifiestos: aprovecha la caché de capas de Docker
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

ENV NODE_ENV=production \
    PORT=3000
EXPOSE 3000

# Seguridad: no ejecutar como root
USER node

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://localhost:3000/ || exit 1

CMD ["node", "src/server.js"]
