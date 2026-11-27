# Self-hosted web build of PersonalPocket (an alternative to Vercel).
#   docker build -t personalpocket-web . && docker run --rm -p 8080:80 personalpocket-web
# The app is fully static — the vault lives in the visitor's browser, so the container holds no user data.

FROM node:22-alpine AS build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
# preinstall runs scripts/cmd-guard.js, so it must be present before npm ci
COPY frontend/scripts ./scripts
RUN npm ci
COPY frontend/ ./
RUN npx expo export --platform web

FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
