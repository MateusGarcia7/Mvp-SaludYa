const {RepositorioLocal, ServicioUsuarios} = SaludYa;
const servicio = new ServicioUsuarios(new RepositorioLocal());
document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const usuario = servicio.autenticar(email, password, ['paciente']);
  if (!usuario) return alert('Credenciales incorrectas');
  servicio.iniciarSesion(usuario);
  window.location.href = '../pages/asignacion.html';
});
