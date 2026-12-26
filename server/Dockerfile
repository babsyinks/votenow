FROM node:22-alpine
WORKDIR /code

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["sh", "myserver.sh"]
