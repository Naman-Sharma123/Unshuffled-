FROM node:22-slim

# sharp needs libvips native deps; they're bundled in the prebuilt binary but
# the slim image may be missing libglib/libstdc++ used by the included libvips.
# Installing these small libs keeps the image lean while ensuring sharp works.
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        libvips42 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json order.js ./
RUN npm install --omit=dev

CMD ["node", "order.js", "/frames"]
