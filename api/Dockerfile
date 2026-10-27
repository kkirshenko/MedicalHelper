FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY *.mjs ./
EXPOSE 3000
CMD ["npm", "start"]
