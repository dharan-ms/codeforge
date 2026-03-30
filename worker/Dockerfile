FROM node:20-alpine
RUN apk add --no-cache docker-cli
WORKDIR /app
COPY prisma /app/prisma
COPY worker /app/worker
WORKDIR /app/worker
RUN npm ci
RUN npx prisma generate
RUN npx tsc
CMD ["node", "dist/index.js"]
