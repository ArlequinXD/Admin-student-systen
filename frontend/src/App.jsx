import { useEffect, useState } from "react";
import axios from "axios";

// 🔧 Detección automática de entorno (Docker o local)
const API_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:5001"   // cuando estás desarrollando fuera de Docker
    : "http://flask_app:5000"); // cuando React corre dentro del contenedor Docker

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    id: null,
    dni: "",
    name: "",
    last_name: "",
    email: "",
    birth_date: "",
    gender: "O",
    address: "",
    phone: "",
    enrollment_year: new Date().getFullYear(),
    status: "activo",
  });
  const [editing, setEditing] = useState(false);

  // === Cargar datos (READ) ===
  const loadStudents = async () => {
    try {
      const res = await axios.get(`${API_URL}/students`);
      setStudents(res.data);
    } catch (err) {
      console.error("❌ Error al cargar estudiantes:", err);
      alert("Error al cargar los datos desde el servidor.");
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // === Guardar o actualizar (CREATE / UPDATE) ===
  const saveStudent = async () => {
    if (!form.dni || !form.name || !form.email) {
      return alert("⚠️ Por favor completa los campos obligatorios: DNI, Nombre y Email.");
    }

    try {
      if (editing) {
        await axios.put(`${API_URL}/students/${form.id}`, form);
        setEditing(false);
      } else {
        await axios.post(`${API_URL}/students`, form);
      }
      resetForm();
      loadStudents();
    } catch (err) {
      console.error("❌ Error al guardar estudiante:", err);
      alert("No se pudo guardar o actualizar el estudiante.");
    }
  };

  // === Editar (prefill form) ===
  const editStudent = (student) => {
    setForm({
      ...student,
      birth_date: student.birth_date ? student.birth_date.split("T")[0] : "",
    });
    setEditing(true);
  };

  // === Eliminar (DELETE) ===
  const removeStudent = async (id) => {
    if (confirm("¿Seguro que deseas eliminar este estudiante?")) {
      try {
        await axios.delete(`${API_URL}/students/${id}`);
        loadStudents();
      } catch (err) {
        console.error("❌ Error al eliminar estudiante:", err);
        alert("Error al eliminar estudiante.");
      }
    }
  };

  // === Limpiar formulario ===
  const resetForm = () => {
    setForm({
      id: null,
      dni: "",
      name: "",
      last_name: "",
      email: "",
      birth_date: "",
      gender: "O",
      address: "",
      phone: "",
      enrollment_year: new Date().getFullYear(),
      status: "activo",
    });
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>🎓 Sistema de Administración de Estudiantes</h1>
        <p style={styles.subtitle}>Unidad Educativa Eloy Alfaro</p>
      </header>

      {/* Formulario */}
      <div style={styles.formContainer}>
        <input style={styles.input} placeholder="DNI" value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} />
        <input style={styles.input} placeholder="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input style={styles.input} placeholder="Apellido" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
        <input style={styles.input} placeholder="Correo" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="date" style={styles.input} value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} />
        <select style={styles.select} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
          <option value="O">Otro</option>
          <option value="M">Masculino</option>
          <option value="F">Femenino</option>
        </select>
        <input style={styles.input} placeholder="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input style={styles.input} placeholder="Dirección" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <button style={editing ? styles.editButton : styles.saveButton} onClick={saveStudent}>
          {editing ? "✏️ Actualizar" : "💾 Guardar"}
        </button>
        {editing && (
          <button style={styles.cancelButton} onClick={() => { setEditing(false); resetForm(); }}>
            ❌ Cancelar
          </button>
        )}
      </div>

      {/* Tabla */}
      <table style={styles.table}>
        <thead>
          <tr style={styles.theadRow}>
            <th>ID</th>
            <th>DNI</th>
            <th>Nombre</th>
            <th>Apellido</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Dirección</th>
            <th>Género</th>
            <th>Año Ingreso</th>
            <th>Estado</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {students.length > 0 ? (
            students.map((s) => (
              <tr key={s.id} style={styles.tbodyRow}>
                <td>{s.id}</td>
                <td>{s.dni}</td>
                <td>{s.name}</td>
                <td>{s.last_name}</td>
                <td>{s.email}</td>
                <td>{s.phone || "-"}</td>
                <td>{s.address || "-"}</td>
                <td>{s.gender}</td>
                <td>{s.enrollment_year}</td>
                <td>{s.status}</td>
                <td>
                  <button style={styles.editButtonSmall} onClick={() => editStudent(s)}>✏️</button>
                  <button style={styles.deleteButton} onClick={() => removeStudent(s.id)}>🗑️</button>
                </td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="11" style={styles.noData}>No hay estudiantes registrados aún.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// === Estilos ===
const styles = {
  container: { width: "90%", margin: "2rem auto", fontFamily: "'Poppins', sans-serif", color: "#333", textAlign: "center" },
  header: { marginBottom: "2rem", backgroundColor: "#004c8c", color: "white", padding: "1rem", borderRadius: "10px" },
  title: { margin: 0, fontSize: "1.8rem" },
  subtitle: { fontSize: "1rem", opacity: 0.9 },
  formContainer: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px", marginBottom: "1.5rem" },
  input: { padding: "0.6rem", width: "18%", borderRadius: "6px", border: "1px solid #ccc" },
  select: { padding: "0.6rem", borderRadius: "6px", border: "1px solid #ccc", width: "15%" },
  saveButton: { backgroundColor: "#007bff", color: "white", border: "none", padding: "0.6rem 1rem", borderRadius: "6px", cursor: "pointer" },
  editButton: { backgroundColor: "#28a745", color: "white", border: "none", padding: "0.6rem 1rem", borderRadius: "6px" },
  cancelButton: { backgroundColor: "#6c757d", color: "white", border: "none", padding: "0.6rem 1rem", borderRadius: "6px" },
  table: { width: "100%", borderCollapse: "collapse", backgroundColor: "white", boxShadow: "0 2px 10px rgba(0,0,0,0.1)", borderRadius: "8px" },
  theadRow: { backgroundColor: "#007bff", color: "white" },
  tbodyRow: { borderBottom: "1px solid #ddd" },
  editButtonSmall: { backgroundColor: "#28a745", color: "white", border: "none", padding: "0.4rem 0.6rem", borderRadius: "6px", marginRight: "5px" },
  deleteButton: { backgroundColor: "#e74c3c", color: "white", border: "none", padding: "0.4rem 0.6rem", borderRadius: "6px" },
  noData: { textAlign: "center", padding: "1rem", color: "#777", fontStyle: "italic" },
};

export default App;
