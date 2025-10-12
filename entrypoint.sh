#!/bin/sh
set -e

echo "Starting NestJS app with NODE_ENV=$NODE_ENV"

if [ "$NODE_ENV" = "production" ]; then
  echo "Running in production mode..."
  yarn start:prod
else
  echo "Running in development mode..."
  yarn start:dev
fi
