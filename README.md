# SaludYa — MVP con programación orientada a objetos

Refactorización del prototipo académico: JavaScript (ES6+), HTML, CSS y localStorage. Se conserva la presentación y las claves y estructura de los datos del MVP original. No hay servidor de aplicación ni base de datos remota.

## Ejecutar

Abrir la carpeta en Visual Studio Code y servir `index.html` con Live Server, o ejecutar `python -m http.server 8000` desde la carpeta del proyecto y abrir http://localhost:8000. Usar datos ficticios.

El administrador de demostración se crea al abrir el inicio: `admin@admin.com` / `admin123`. Con esa cuenta se puede crear una agenda; luego registrar un paciente, iniciar sesión y reservar una cita en el horario disponible.

## Arquitectura

- `js/modelos.js`: clases de dominio y servicios. `Usuario` es la clase base de `Paciente`, `Doctor` y, a través de Doctor, `Administrador`. `Agenda` y `Cita` representan entidades. `RepositorioLocal` encapsula el almacenamiento. `ServicioUsuarios`, `ServicioAgendas` y `ServicioCitas` coordinan operaciones y reglas de negocio.
- `js/registro.js`, `loginDoctor.js`, `loginPaciente.js`, `crearAgenda.js`, `asignacion.js`, `citasAsignadas.js`, `menuDoctor.js` y `script.js`: controladores de interfaz que utilizan las clases. `recuperar.js` conserva la simulación original de recuperación de contraseña.
- `pages/`, `css/`, `assets/`: interfaces, estilos e imágenes originales (se añade la referencia al modelo en las páginas que ejecutan scripts).

## Pruebas

`npm run test:modelos` (Node.js 18 o superior): cuatro grupos de pruebas sin dependencias externas, para registro y autenticación, agendas, citas, herencia y polimorfismo.

`npm ci` y `npm test`: pruebas de interfaz Jest originales. Se ajustó la prueba de agenda duplicada para que use la fecha seleccionada, en vez de un mes fijo. Las pruebas Jest no se ejecutaron en el entorno de preparación por falta de dependencias instaladas. La prueba integral en Chromium fue bloqueada por las restricciones de navegación del entorno.

## Alcance y limitaciones

Se conserva el comportamiento académico original, incluida la simulación de recuperación de contraseña y el listado de citas de doctor/administrador. Se añade validación de franjas invertidas y de turnos que ya no están disponibles. No se incorpora un backend ni autenticación segura: las credenciales y los registros están en localStorage, la cuenta administrativa es de demostración y la identificación de las citas del paciente sigue basada en su nombre como en el original. No utilizar para datos de pacientes reales ni como sistema clínico de producción.
