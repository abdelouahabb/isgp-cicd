# Day 3: Production Container Specification
FROM node:22.14.0-alpine AS runtime

WORKDIR /app

# Create dedicated non-root user for security isolation
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy application source with least-privilege ownership
COPY --chown=appuser:appgroup src/ ./src/

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

USER appuser

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["node", "src/service.js"]
