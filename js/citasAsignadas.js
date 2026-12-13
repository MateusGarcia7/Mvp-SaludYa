const {RepositorioLocal, ServicioUsuarios, ServicioCitas, Usuario} = SaludYa;
const repo = new RepositorioLocal();
const auth = new ServicioUsuarios(repo);
const servicio = new ServicioCitas(repo);
const usuario = Usuario.desdeSesion(repo.leer('usuarioLogueado', null));
if (!usuario) {
  window.location.replace('login-paciente.html');
} else {
  document.getElementById('logout').addEventListener('click', e => {
    e.preventDefault(); auth.cerrarSesion(); window.location.href = '../index.html';
  });
  if (!usuario.puedeCrearAgenda()) document.getElementById('crearAgenda').style.display = 'none';
  // Se conserva la visibilidad del listado original (doctor/admin: todas las citas).
  function cargarCitas() {
    const lista = document.getElementById('listaCitas');
    lista.replaceChildren();
    const citas = usuario.puedeCrearAgenda() ? servicio.listar() : servicio.paraUsuario(usuario);
    citas.forEach(cita => {
      const fila = lista.insertRow();
      fila.insertCell().textContent = cita.fechaDeseada;
      fila.insertCell().textContent = cita.paciente;
      const celda = fila.insertCell();
      const div = document.createElement('div'); div.className = 'attention-cell';
      const span = document.createElement('span'); span.textContent = cita.tipoAtencion;
      const boton = document.createElement('button'); boton.textContent = 'Eliminar';
      boton.addEventListener('click', () => {
        if (confirm(`¿Eliminar la cita de ${cita.paciente}?`)) { servicio.eliminar(cita.id); cargarCitas(); }
      });
      div.append(span, boton); celda.append(div);
    });
  }
  cargarCitas();
}
