FROM ghcr.io/home-assistant/base:3.23

ARG BUILD_VERSION
ARG BUILD_ARCH

RUN apk add --no-cache nodejs
WORKDIR /opt/ipad-player
COPY app/package.json ./
COPY app/src ./src
COPY app/web ./web

LABEL \
  io.hass.version="${BUILD_VERSION}" \
  io.hass.type="app" \
  io.hass.arch="${BUILD_ARCH}"

CMD ["node", "src/index.js"]
