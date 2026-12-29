FROM node:26.15.1-alpine
WORKDIR /app

ENV NODE_ENV=production

COPY yarn.lock ./
COPY .yarnrc.docker.yml ./.yarnrc.yml
COPY .yarn/releases .yarn/releases

RUN echo '{"name":"app","version":"1.0.0"}' > package.json

# The pinned release from .yarn/releases, run directly: node 25+ no longer ships corepack, and this
# needs no yarn download at build time.
# Pinned: without a version every image build takes the newest release. Express 5.3 got in that way
# and crashed the server.
RUN node .yarn/releases/yarn-4.17.0.cjs add --exact expo-server@58.1.2 express@5.3.0 compression@1.8.2 morgan@1.12.1

COPY dist ./dist
COPY server.ts ./server.ts

CMD ["node", "server.ts"]