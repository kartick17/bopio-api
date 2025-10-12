# ---- Base Stage ----
FROM node:22-alpine AS base
WORKDIR /app
COPY package.json yarn.lock ./

# ---- Dependencies Stage ----
FROM base AS deps
RUN yarn install

# ---- Build Stage ----
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN yarn build

# ---- Production Stage ----
FROM node:22-alpine AS production
WORKDIR /app

# Copy only necessary files
COPY package.json yarn.lock ./
# RUN yarn install --production --frozen-lockfile
RUN yarn install 

# Copy built code
COPY --from=build /app/dist ./dist
COPY entrypoint.sh ./entrypoint.sh

# Make entrypoint executable
RUN chmod +x /app/entrypoint.sh

EXPOSE 3000

# ENTRYPOINT ["/app/entrypoint.sh"]
