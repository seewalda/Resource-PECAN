# Multi-stage build
# Stage 1: Build der Next.js App
FROM node:18-alpine AS builder

WORKDIR /app

# Package files kopieren
COPY package*.json ./

# Dependencies installieren (alle, auch devDependencies für Build)
RUN npm ci

# Source code kopieren
COPY . .

# Build erstellen (erzeugt automatisch /out Ordner bei output: 'export')
RUN npm run build

# Stage 2: Nginx Setup
FROM nginx:alpine

# Statische Dateien aus dem Builder kopieren
COPY --from=builder /app/out /usr/share/nginx/html

# Custom nginx.conf kopieren
COPY nginx.conf /etc/nginx/nginx.conf

# Port freigeben
EXPOSE 80

# Nginx starten
CMD ["nginx", "-g", "daemon off;"]