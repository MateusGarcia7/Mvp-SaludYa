const {RepositorioLocal, ServicioUsuarios, ServicioAgendas, ServicioCitas, Usuario} = SaludYa;
const repo = new RepositorioLocal();
const auth = new ServicioUsuarios(repo);
const agendas = new ServicioAgendas(repo);
const citas = new ServicioCitas(repo);
const usuario = repo.leer('usuarioLogueado', null);
const pacienteActual = repo.leer('usuarios').find(u => u.id === usuario?.id);
if (!usuario || !pacienteActual) {
  window.location.href = 'login-paciente.html';
} else {
  const form = document.getElementById('register-form');
  const fecha = document.getElementById('fecha-deseada');
  const doctor = document.getElementById('doctor-select');
  const hora = document.getElementById('hora-cita');
  document.getElementById('bienvenida').textContent = `Bienvenido, ${usuario.nombre}`;
  document.getElementById('logout').addEventListener('click', e => {
    e.preventDefault(); auth.cerrarSesion(); window.location.href = '../index.html';
  });
  document.getElementById('crearAgenda').style.display = Usuario.desdeSesion(usuario).puedeCrearAgenda() ? '' : 'none';
  function cargarHorarios() {
    hora.innerHTML = '<option value="">Seleccione una hora</option>';
    const disponibles = fecha.value && doctor.value ? agendas.horarios(fecha.value, doctor.value) : [];
    disponibles.forEach(h => hora.add(new Option(h, h)));
    hora.disabled = disponibles.length === 0;
  }
  fecha.addEventListener('change', () => {
    doctor.innerHTML = '<option value="" selected disabled>Seleccione un doctor</option>';
    agendas.doctores(fecha.value).forEach(a => doctor.add(new Option(a.doctorNombre, a.doctorId)));
    cargarHorarios();
  });
  doctor.addEventListener('change', cargarHorarios);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const error = citas.reservar({paciente: usuario.nombre, cc: pacienteActual.documentNumber,
      motivoConsulta: document.getElementById('motivo-consulta').value,
      fechaDeseada: fecha.value, tipoAtencion: document.getElementById('tipo-atencion').value,
      doctorId: Number(doctor.value), doctor: doctor.selectedOptions[0]?.textContent.trim(), hora: hora.value});
    if (error) { alert(error); cargarHorarios(); return; }
    alert('Cita registrada exitosamente');
    form.reset(); cargarHorarios();
  });
}
