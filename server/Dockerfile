# Server image for Express API
FROM mcr.microsoft.com/devcontainers/javascript-node:18

WORKDIR /app

# Install dependencies from root package files (server deps live at root)
COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy server source code
COPY server/ ./server/

# Expose API port
EXPOSE 5000

# Run server directly with node (avoid nodemon in container)
CMD ["node", "server/index.js"]


