# Etapa 1: instalar dependencias
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Etapa 2: imagen final
FROM node:24-alpine

# Eliminar npm y npx del entorno de ejecución
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx

WORKDIR /app

COPY --from=builder --chown=node:node /app /app

ENV NODE_ENV=production \
    PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://localhost:3000/ || exit 1

USER node

CMD ["node", "src/server.js"]
