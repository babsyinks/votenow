FROM node:26-alpine
WORKDIR /code

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build && mkdir -p dist/logs && chown node:node dist/logs

USER node

EXPOSE 3001

CMD ["sh", "myserver.sh"]
