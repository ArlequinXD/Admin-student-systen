# === Etapa de compilación ===
FROM node:18-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Cargar el modo Docker (usando .env.docker)
ARG MODE=docker
ENV VITE_API_URL=http://flask_app:5000

RUN npm run build

# === Etapa de ejecución ===
FROM node:18-alpine
WORKDIR /app
COPY --from=build /app /app
EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
