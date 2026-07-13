# Use lightweight Node.js 20 image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy application source code
COPY . .

# Expose port (default is 5001)
EXPOSE 5001

# Command to run the application
CMD ["node", "src/server.js"]
