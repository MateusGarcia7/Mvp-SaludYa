const {RepositorioLocal, ServicioUsuarios, ServicioCitas, Usuario} = SaludYa;
const repo = new RepositorioLocal();
const auth = new ServicioUsuarios(repo);
const servicio = new ServicioCitas(repo);
const usuario = repo.leer("usuarioLogueado", null);

if (!Usuario.desdeSesion(usuario)?.puedeCrearAgenda()) {
  window.location.href = "../index.html";
} else {
document.getElementById("nombreDoctor").textContent =
  `Hola Dr. ${usuario.nombre}`;

const citas = servicio.paraUsuario(Usuario.desdeSesion(usuario));

const hoy = new Date().toISOString().split("T")[0];

const citasHoy = citas.filter((cita) => cita.fechaDeseada === hoy).length;

const citasPendientes = citas.filter(
  (cita) => cita.estado === "pendiente",
).length;

const citasCanceladas = citas.filter(
  (cita) => cita.estado === "cancelada",
).length;

const citasAtendidas = citas.filter(
  (cita) => cita.estado === "atendida",
).length;

const listaCitasDoctor = document.getElementById("listaCitasDoctor");

citas.forEach((cita) => {
    const citaDiv = document.createElement("div");
    citaDiv.classList.add("cita-item");
    citaDiv.innerHTML = `
      <strong>Paciente:</strong> ${cita.paciente} <br>
      <strong>Motivo:</strong> ${cita.motivoConsulta} <br>
      <strong>Fecha:</strong> ${cita.fechaDeseada} <br>
      <strong>Tipo de Atención:</strong> ${cita.tipoAtencion} <br>
      <strong>Estado:</strong> ${cita.estado}
    `;
    listaCitasDoctor.appendChild(citaDiv);
  });

document.getElementById("citasHoy").textContent = citasHoy;

document.getElementById("citasPendientes").textContent = citasPendientes;

document.getElementById("citasCanceladas").textContent = citasCanceladas;

document.getElementById("citasAtendidas").textContent = citasAtendidas;

document.getElementById("citasHoyBar").style.height = `${citasHoy * 10}px`;

document.getElementById("citasPendientesBar").style.height =
  `${citasPendientes * 10}px`;

document.getElementById("citasCanceladasBar").style.height =
  `${citasCanceladas * 10}px`;

document.getElementById("citasAtendidasBar").style.height =
  `${citasAtendidas * 10}px`;

  const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", (e) => {
    e.preventDefault();

    auth.cerrarSesion();

    window.location.href = "../index.html";
});
}
