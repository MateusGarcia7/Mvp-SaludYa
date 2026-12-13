const {RepositorioLocal, Agenda, ServicioAgendas, ServicioUsuarios, Usuario} = typeof module !== "undefined" && module.exports ? require("./modelos.js") : SaludYa;
const repo = new RepositorioLocal();
const servicio = new ServicioAgendas(repo);
const auth = new ServicioUsuarios(repo);

const usuario = repo.leer("usuarioLogueado", null);

const monthYear = document.getElementById("monthYear");
const calendarDates = document.getElementById("calendarDates");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

let currentDate = new Date();

if (!usuario) {
    window.location.href = "../index.html";
}

if (usuario && usuario.role !== "doctor" && usuario.role !== "admin") {
    window.location.href = "../index.html";
}

document.getElementById("doctorNombre").value = usuario?.nombre || "";

let fechaSeleccionada = null;

// Adaptadores conservados para las pruebas existentes.
function formatDate(year, month, day) { return Agenda.fechaISO(year, month, day); }
function validateAgendaData(fecha, agendas, doctorId, horaInicio, horaFin) {
    return Agenda.validar(fecha, agendas, doctorId, horaInicio, horaFin);
}
function createAgendaObject(usuario, fecha, horaInicio, horaFin) { return new Agenda(usuario, fecha, horaInicio, horaFin); }

// OBTENER FECHA SELECCIONADA
function getFechaSeleccionada() {
    return fechaSeleccionada;
}

// RENDERIZAR CALENDARIO
function renderCalendar() {

    if (!monthYear || !calendarDates) return;

    calendarDates.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNames = [
        "ENERO",
        "FEBRERO",
        "MARZO",
        "ABRIL",
        "MAYO",
        "JUNIO",
        "JULIO",
        "AGOSTO",
        "SEPTIEMBRE",
        "OCTUBRE",
        "NOVIEMBRE",
        "DICIEMBRE"
    ];

    monthYear.textContent = `${monthNames[month]} DE ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    // ESPACIOS VACIOS AL INICIO DEL MES
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("button");

        empty.classList.add("inactive");
        empty.disabled = true;

        calendarDates.appendChild(empty);
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    // GENERAR DIAS DEL MES
    for (let day = 1; day <= lastDate; day++) {

        const button = document.createElement("button");
        button.textContent = day;

        const fechaBoton = new Date(year, month, day);

        // BLOQUEAR FECHAS ANTERIORES
        if (fechaBoton < hoy) {
            button.disabled = true;
            button.classList.add("inactive");
        }

        // SELECCIONAR FECHA
        button.addEventListener("click", () => {

            document.querySelectorAll(".calendar-dates button").forEach(
                (btn) => btn.classList.remove("selected")
            );

            button.classList.add("selected");

            fechaSeleccionada = formatDate(year, month, day);
        });

        calendarDates.appendChild(button);
    }
}

// MES ANTERIOR
prevMonth?.addEventListener("click", () => {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

// MES SIGUIENTE
nextMonth?.addEventListener("click", () => {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

// MOSTRAR CALENDARIO
renderCalendar();

// BOTON GUARDAR AGENDA
const btnGuardarAgenda = document.getElementById("btnGuardarAgenda");

btnGuardarAgenda.addEventListener("click", () => {

    if (
        !usuario ||
        (usuario.role !== "doctor" && usuario.role !== "admin")
    ) {
        return;
    }

    const horaInicio = document.getElementById("horaInicio").value;
    const horaFin = document.getElementById("horaFin").value;

    const validation = servicio.guardar(usuario, fechaSeleccionada, horaInicio, horaFin);
    if (!validation.valid) { alert(validation.message); return; }

    alert("Agenda creada correctamente");

    cargarAgendas();
});

// MOSTRAR AGENDAS CREADAS
function cargarAgendas() {

    if (
        !usuario ||
        (usuario.role !== "doctor" && usuario.role !== "admin")
    ) {
        return;
    }

    const contenedor = document.getElementById("listaAgendas");

    if (!contenedor) return;

    let agendas = servicio.listar();

    const agendasDoctor = agendas.filter(
        (agenda) => agenda.doctorId === usuario.id
    );

    contenedor.innerHTML = "";

    agendasDoctor.forEach((agenda) => {

        contenedor.innerHTML += `
            <div class="agenda-item" style="color:#333;">

                <p>
                    ${agenda.fecha}
                </p>

                <p>
                    ${agenda.horaInicio}
                    -
                    ${agenda.horaFin}
                </p>

                <button
                    class="btn-danger"
                    onclick="eliminarAgenda(${agenda.id})"
                >
                    Eliminar
                </button>

            </div>
        `;
    });
}

// ELIMINAR UNA AGENDA
function eliminarAgenda(id) {

    if (
        !usuario ||
        (usuario.role !== "doctor" && usuario.role !== "admin")
    ) {
        return;
    }

    const confirmar = confirm("¿Eliminar esta agenda?");

    if (!confirmar) return;

    servicio.eliminar(id);

    cargarAgendas();
}

// CERRAR SESION
const btnLogout = document.getElementById("logoutBtn");

if (btnLogout) {

    btnLogout.addEventListener("click", (e) => {

        e.preventDefault();

        auth.cerrarSesion();

        window.location.href = "../index.html";
    });
}

// CARGAR AGENDAS AL INICIAR
cargarAgendas();

// EXPORTACIONES PARA PRUEBAS
if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        renderCalendar,
        formatDate,
        validateAgendaData,
        createAgendaObject,
        eliminarAgenda,
        getFechaSeleccionada
    };
}
