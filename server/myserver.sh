#!/bin/sh
# Starts the server image: update the database, then run the built server.
set -e
npx sequelize-cli db:migrate
exec node dist/server.js
