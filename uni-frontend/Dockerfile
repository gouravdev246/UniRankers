# Use lightweight Node.js 20 image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy dependency configs
COPY package*.json ./

# Install ALL dependencies (so we have Tailwind/PostCSS for build)
RUN npm ci

# Copy the frontend code
COPY . .

# Build the Next.js production package
RUN npm run build

# Remove development dependencies to keep the image lightweight
RUN npm prune --production

# Expose port (Next.js default is 3000)
EXPOSE 3000

# Start Next.js in production mode
CMD ["npm", "start"]
