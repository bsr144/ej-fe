# ---- build stage ----
FROM node:20-alpine AS build

WORKDIR /app

ARG VITE_BASE_URL
ENV VITE_BASE_URL=$VITE_BASE_URL

COPY package.json package-lock.json ./
RUN npm ci --silent

COPY . .
RUN npm run build

# ---- serve stage ----
FROM nginx:1.27-alpine

# Build-time fallback path: bake VITE_BASE_URL as the default the entrypoint uses
# when no runtime APP_BASE_URL/VITE_BASE_URL is provided at `docker run`.
ARG VITE_BASE_URL
ENV VITE_BASE_URL=$VITE_BASE_URL

COPY --from=build /app/build /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Runtime API-URL injection (ADR 0004 §5): substitute $APP_BASE_URL / $VITE_BASE_URL
# into config.js at container start, then exec nginx, so ONE image serves any env.
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
