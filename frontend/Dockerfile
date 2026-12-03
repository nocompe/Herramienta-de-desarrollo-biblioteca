# Imagen de produccion del frontend de BiblioTech UTP (React + Vite).
# Etapa 1 compila la aplicacion; etapa 2 la sirve con Nginx, que ademas
# reenvia las peticiones /api al backend (API_UPSTREAM).
FROM node:22-alpine AS compilacion
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Ruta relativa: el navegador llama a /api del mismo dominio y Nginx la reenvia.
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=compilacion /app/dist /usr/share/nginx/html

# PORT: puerto donde escucha Nginx (Render define el suyo).
# API_UPSTREAM: direccion del backend (en docker compose, el servicio "backend").
# NGINX_ENTRYPOINT_LOCAL_RESOLVERS: la imagen oficial lee el DNS del contenedor
# y lo deja en NGINX_LOCAL_RESOLVERS, que usa la plantilla.
ENV PORT=80 \
    API_UPSTREAM=http://backend:8000 \
    NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q --spider "http://127.0.0.1:${PORT}/" || exit 1
