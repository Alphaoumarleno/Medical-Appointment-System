FROM node:22-alpine

WORKDIR /app

# Install deps first — layer cached unless package*.json changes
COPY package.json package-lock.json* ./
RUN npm install

# Config files baked into the image (NOT overridden by volume mounts)
COPY index.html vite.config.ts \
     tsconfig.json tsconfig.app.json tsconfig.node.json \
     tailwind.config.ts postcss.config.js ./

# Source — will be shadowed by the ./src volume mount at runtime
COPY src/    ./src/
COPY public/ ./public/

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
