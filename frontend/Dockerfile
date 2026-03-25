FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose dev server port
EXPOSE 4200

# Start Angular dev server (used by docker-compose)
CMD ["npx", "ng", "serve", "--host", "0.0.0.0", "--poll", "2000"]
