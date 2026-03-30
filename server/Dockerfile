FROM node:20-alpine
WORKDIR /app
COPY prisma /app/prisma
COPY server /app/server
WORKDIR /app/server
RUN npm ci
RUN npx prisma generate
RUN npx tsc
EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
