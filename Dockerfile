FROM node:20

WORKDIR usr/src/app

COPY package*.json ./

COPY . .

RUN npm install --f

RUN apt-get update && apt-get install -y chromium

EXPOSE 3000

CMD ["npm", "start"]
