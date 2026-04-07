FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (swagger:generate needs swagger-autogen in deps)
RUN npm ci --only=production

# Copy application files
COPY . .

# Generate openapi.json spec at build time (consumed by Scalar UI at /api/docs)
ARG API_HOST=zeno.epitools.bj
ENV API_HOST=${API_HOST}
RUN node src/openapi.js

# Expose port (default 3002, overridable via PORT env)
EXPOSE 3002

# Health check (uses PORT env var, defaults to 3002)
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s \
  CMD node -e "const p=process.env.PORT||3002;require('http').get('http://localhost:'+p+'/health',(r)=>{process.exit(r.statusCode===200?0:1)})"

# Run as non-root user
USER node

# Start server
CMD ["npm", "start"]
