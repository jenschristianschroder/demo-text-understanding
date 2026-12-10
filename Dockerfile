FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig*.json vite.config.ts index.html ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM mcr.microsoft.com/azurelinux/base/nginx:1.30.6-2-azl3.0.20261120
RUN set -eu; \
    nginx_version="$(rpm -q --qf '%{VERSION}' nginx)"; \
    nginx_package_version="$(rpm -q --qf '%{VERSION}-%{RELEASE}' nginx)"; \
    test "$(rpm --eval "%{lua:print(rpm.vercmp('$nginx_package_version', '1.30.6-2'))}")" -ge 0; \
    test "$(nginx -v 2>&1)" = "nginx version: nginx/$nginx_version"; \
    mkdir -p /etc/nginx/conf.d; \
    sed -i 's|include /etc/nginx/nginx.conf.default;|include /etc/nginx/conf.d/*.conf;|' /etc/nginx/nginx.conf; \
    grep -Fq 'include /etc/nginx/conf.d/*.conf;' /etc/nginx/nginx.conf; \
    ln -sf /dev/stdout /var/log/nginx/access.log; \
    ln -sf /dev/stderr /var/log/nginx/error.log
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /tmp/default.conf.template
EXPOSE 80
ENV API_BACKEND_URL=http://text-understanding-api:3001
CMD ["bash", "-c", "template=$(< /tmp/default.conf.template) && printf '%s\\n' \"${template//\\$\\{API_BACKEND_URL\\}/\"$API_BACKEND_URL\"}\" > /etc/nginx/conf.d/default.conf && exec nginx -g 'daemon off;'"]
