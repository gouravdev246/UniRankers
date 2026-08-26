# Use lightweight Node.js 20 Alpine base image
FROM node:20-alpine

# Set environment variables for production
ENV NODE_ENV=production
ENV PORT=5001

# Set working directory
WORKDIR /app

# Copy package management files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy application source code with non-root ownership
COPY --chown=node:node . .

# Create required directories for uploads & temporary files with node ownership
RUN mkdir -p public/temp uploads logs && chown -R node:node /app

# Switch to unprivileged non-root user for security on Ubuntu server
USER node

# Expose server port
EXPOSE 5001

# Health check to ensure container is healthy and responding
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:${PORT}/ || exit 1

# Command to start the backend application
CMD ["node", "src/server.js"]


