# Production Dockerfile for React/Vite
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install
RUN npm install terser --save-dev

COPY . .
RUN npm run build

# Serve with lightweight HTTP server
FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 4091

CMD ["serve", "-s", "dist", "-l", "4091"]
