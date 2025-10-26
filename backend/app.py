from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from dotenv import load_dotenv
from datetime import datetime
import os

# === Cargar variables del archivo .env ===
load_dotenv()

app = Flask(__name__)

# === Configuración CORS ===
# Permitir tanto localhost (modo desarrollo) como react_app (modo Docker)
CORS(app, origins=["http://localhost:5173", "http://react_app:5173"])

# === Configuración de conexión MySQL ===
user = os.getenv("MYSQL_USER", "admin")
password = os.getenv("MYSQL_PASSWORD", "admin123")
host = os.getenv("MYSQL_HOST", "localhost")
database = os.getenv("MYSQL_DB", "students_db")
port = os.getenv("MYSQL_PORT", "3306")

app.config["SQLALCHEMY_DATABASE_URI"] = f"mysql+pymysql://{user}:{password}@{host}:{port}/{database}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)

# === MODELO DE DATOS ===
class Student(db.Model):
    __tablename__ = "student"  # 👈 tu tabla real
    id = db.Column(db.Integer, primary_key=True)
    dni = db.Column(db.String(10), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    birth_date = db.Column(db.Date)
    gender = db.Column(db.Enum('M', 'F', 'O'), default='O')
    address = db.Column(db.String(150))
    phone = db.Column(db.String(20))
    enrollment_year = db.Column(db.Integer, default=datetime.now().year)
    status = db.Column(db.Enum('activo', 'inactivo'), default='activo')

    def to_dict(self):
        return {
            "id": self.id,
            "dni": self.dni,
            "name": self.name,
            "last_name": self.last_name,
            "email": self.email,
            "birth_date": str(self.birth_date) if self.birth_date else None,
            "gender": self.gender,
            "address": self.address,
            "phone": self.phone,
            "enrollment_year": self.enrollment_year,
            "status": self.status,
        }


# === Verificar conexión y crear tablas ===
try:
    with app.app_context():
        db.session.execute(db.text("SELECT 1"))
        print("✅ Conexión a MySQL exitosa.")
        db.create_all()
except Exception as e:
    print("❌ Error de conexión a MySQL:", e)


# === RUTAS API ===

@app.route("/")
def index():
    """Ruta raíz para ver estado del backend"""
    return jsonify({
        "message": "✅ API de Administración de Estudiantes funcionando correctamente 🚀",
        "routes": {
            "GET /students": "Lista todos los estudiantes",
            "POST /students": "Crea un nuevo estudiante",
            "PUT /students/<id>": "Actualiza datos del estudiante",
            "DELETE /students/<id>": "Elimina un estudiante por su ID"
        }
    })


# === READ ===
@app.route("/students", methods=["GET"])
def get_students():
    students = [s.to_dict() for s in Student.query.all()]
    return jsonify(students), 200


# === CREATE ===
@app.route("/students", methods=["POST"])
def create_student():
    data = request.json
    required = ["dni", "name", "last_name", "email"]
    if not all(k in data for k in required):
        return jsonify({"error": "Datos incompletos"}), 400

    # Evitar duplicados
    if Student.query.filter_by(dni=data["dni"]).first():
        return jsonify({"error": "El DNI ya existe"}), 409
    if Student.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "El correo ya existe"}), 409

    s = Student(
        dni=data["dni"],
        name=data["name"],
        last_name=data["last_name"],
        email=data["email"],
        birth_date=data.get("birth_date"),
        gender=data.get("gender", "O"),
        address=data.get("address"),
        phone=data.get("phone"),
        enrollment_year=data.get("enrollment_year", datetime.now().year),
        status=data.get("status", "activo"),
    )

    db.session.add(s)
    db.session.commit()
    return jsonify(s.to_dict()), 201


# === UPDATE ===
@app.route("/students/<int:id>", methods=["PUT"])
def update_student(id):
    s = Student.query.get_or_404(id)
    data = request.json

    for field in [
        "dni", "name", "last_name", "email",
        "birth_date", "gender", "address",
        "phone", "enrollment_year", "status"
    ]:
        if field in data:
            setattr(s, field, data[field])

    db.session.commit()
    return jsonify({"message": f"Estudiante con ID {id} actualizado correctamente."}), 200


# === DELETE ===
@app.route("/students/<int:id>", methods=["DELETE"])
def delete_student(id):
    s = Student.query.get_or_404(id)
    db.session.delete(s)
    db.session.commit()
    return jsonify({"message": f"Estudiante con ID {id} eliminado correctamente."}), 200


# === Punto de entrada ===
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
