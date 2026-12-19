FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Next.js bakes rewrite destinations in at BUILD time, so this must be an ARG,
# not only a runtime env var. Inside docker-compose the API is reachable as "backend".
ARG BACKEND_URL=http://backend:8000
ENV BACKEND_URL=$BACKEND_URL
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
