const {RepositorioLocal, ServicioUsuarios, Paciente} = typeof module !== "undefined" && module.exports ? require("./modelos.js") : SaludYa;
const repo = new RepositorioLocal();
const servicio = new ServicioUsuarios(repo);
const form = document.getElementById("register-form");

function validateRegistroData(data) { return ServicioUsuarios.validarRegistro(data); }
function isEmailRegistered(email, usuarios = []) { return ServicioUsuarios.correoRegistrado(email, usuarios); }
function createRegistroUsuario(data) { return new Paciente(data); }

function handleRegisterSubmit(e) {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const genero = document.getElementById("gender").value;
  const edad = document.getElementById("age").value;
  const confirmPassword = document.getElementById("confirm-password").value;
  const documentType = document.getElementById("document-type").value;
  const documentNumber = document.getElementById("document-number").value;
  const name = document.getElementById("name").value;

  const formData = {
    name,
    email,
    password,
    genero,
    edad,
    confirmPassword,
    documentType,
    documentNumber,
  };

  const error = servicio.registrar(formData);
  if (error) { alert(error); return; }
  alert("Usuario registrado exitosamente");
  safeRedirect("./login-paciente.html");
}

if (form) {
  form.addEventListener("submit", handleRegisterSubmit);
}

const usuario = repo.leer("usuarioLogueado", null);

if (usuario?.role === "paciente") {
  safeRedirect("../pages/asignacion.html");
} else if (usuario?.role === "doctor" || usuario?.role === "admin") {
  safeRedirect("../pages/menu-doctor.html");
}

function safeRedirect(url) {
  if (typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.includes("jsdom")) {
    return;
  }

  try {
    window.location.assign(url);
  } catch (error) {
    if (error && typeof error.message === "string" && error.message.includes("Not implemented: navigation")) {
      return;
    }
    throw error;
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    validateRegistroData,
    isEmailRegistered,
    createRegistroUsuario,
    handleRegisterSubmit,
  };
}
