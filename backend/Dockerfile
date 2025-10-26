# === Imagen base ligera ===
FROM python:3.12-slim

# === Variables de entorno ===
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FLASK_ENV=development

# === Directorio de trabajo ===
WORKDIR /app

# === Instalar dependencias del sistema necesarias para PyMySQL y cryptography ===
RUN apt-get update && apt-get install -y --no-install-recommends \
    netcat-traditional gcc libffi-dev libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# === Copiar e instalar dependencias Python ===
COPY requirements.txt .
RUN pip install --upgrade pip && pip install --no-cache-dir -r requirements.txt

# === Copiar el código fuente ===
COPY . .

# === Script de espera a MySQL antes de arrancar Flask ===
# Este script evita errores cuando Flask se inicia antes de que MySQL esté listo
RUN echo '#!/bin/bash\n\
echo "⏳ Esperando a MySQL..."\n\
until nc -z $MYSQL_HOST $MYSQL_PORT; do\n\
  sleep 2\n\
  echo "⏳ Esperando a MySQL..."\n\
done\n\
echo "✅ MySQL está listo, iniciando Flask..."\n\
exec python app.py' > /wait-for-db.sh && chmod +x /wait-for-db.sh

# === Puerto expuesto (Flask) ===
EXPOSE 5000

# === Comando principal ===
CMD ["/bin/bash", "/wait-for-db.sh"]
