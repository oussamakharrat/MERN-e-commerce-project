# Use Node.js 18 Debian slim as base image (more reliable pulls on some networks)
FROM node:18-bullseye-slim

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy server code
COPY server/ ./server/

# Copy .env (in production, use secrets)
COPY .env ./

# Expose port
EXPOSE 5000

# Start the server
CMD ["npm", "start"]