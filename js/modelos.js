/* Modelo y servicios de SaludYa. Compatible con navegador y CommonJS (Jest). */
(() => {
  class RepositorioLocal {
    #storage;
    constructor(storage = globalThis.localStorage) { this.#storage = storage; }
    leer(clave, defecto = []) {
      const dato = this.#storage.getItem(clave);
      return dato === null ? defecto : JSON.parse(dato);
    }
    guardar(clave, dato) { this.#storage.setItem(clave, JSON.stringify(dato)); }
    eliminar(clave) { this.#storage.removeItem(clave); }
  }

  class Usuario {
    constructor({id = Date.now(), name, email, password, rol}) {
      Object.assign(this, {id, name, email, password, rol});
    }
    coincide(email, password) { return this.email === email && this.password === password; }
    crearSesion() { return {id: this.id, nombre: this.name, email: this.email, role: this.rol}; }
    puedeCrearAgenda() { return false; }
    consultarCitas(citas) { return []; }
    static desdeDatos(datos) {
      if (datos.rol === 'paciente') return new Paciente(datos);
      if (datos.rol === 'doctor') return new Doctor(datos);
      if (datos.rol === 'admin') return new Administrador(datos);
      return new Usuario(datos);
    }
    static desdeSesion(sesion) {
      return sesion ? Usuario.desdeDatos({...sesion, name: sesion.nombre, rol: sesion.role}) : null;
    }
  }
  class Paciente extends Usuario {
    constructor(datos) {
      super({...datos, rol: 'paciente'});
      const {edad, genero, documentType, documentNumber} = datos;
      Object.assign(this, {edad, genero, documentType, documentNumber});
    }
    consultarCitas(citas) { return citas.filter(c => c.paciente === this.name); }
  }
  class Doctor extends Usuario {
    constructor(datos) { super({...datos, rol: 'doctor'}); }
    puedeCrearAgenda() { return true; }
    consultarCitas(citas) { return citas.filter(c => String(c.doctorId) === String(this.id)); }
  }
  class Administrador extends Doctor {
    constructor(datos) { super(datos); this.rol = 'admin'; }
    consultarCitas(citas) { return citas; }
  }
  class ServicioUsuarios {
    constructor(repo) { this.repo = repo; }
    static validarRegistro(data) {
      return ['name','email','password','genero','edad','confirmPassword','documentType','documentNumber']
        .every(campo => data[campo] !== undefined && String(data[campo]).trim() !== '');
    }
    static correoRegistrado(email, usuarios = []) { return usuarios.some(u => u.email === email); }
    registrar(data) {
      const usuarios = this.repo.leer('usuarios');
      if (!ServicioUsuarios.validarRegistro(data)) return 'Todos los campos son obligatorios';
      if (data.password !== data.confirmPassword) return 'Las contraseñas no coinciden';
      if (ServicioUsuarios.correoRegistrado(data.email, usuarios)) return 'El correo ya está registrado';
      usuarios.push(new Paciente(data));
      this.repo.guardar('usuarios', usuarios);
      return null;
    }
    autenticar(email, password, roles) {
      const usuario = this.repo.leer('usuarios').map(u => Usuario.desdeDatos(u))
        .find(u => u.coincide(email, password) && (roles.includes(u.rol) || roles.includes('*')));
      return usuario || null;
    }
    iniciarSesion(usuario) { this.repo.guardar('usuarioLogueado', usuario.crearSesion()); }
    cerrarSesion() { this.repo.eliminar('usuarioLogueado'); }
    crearAdminPorDefecto() {
      const usuarios = this.repo.leer('usuarios');
      if (!usuarios.some(u => u.rol === 'admin')) {
        usuarios.push(new Administrador({name:'Administrador', email:'admin@admin.com', password:'admin123'}));
        this.repo.guardar('usuarios', usuarios);
      }
    }
  }
  class Agenda {
    constructor(usuario, fecha, horaInicio, horaFin) {
      Object.assign(this, {id: Date.now(), doctorId: usuario.id, doctorNombre: usuario.nombre, fecha, horaInicio, horaFin});
    }
    static fechaISO(year, month, day) { return `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`; }
    static minutos(hora) {
      const [tiempo, periodo] = hora.trim().toLowerCase().split(/\s+/);
      const [h,m] = tiempo.split(':').map(Number);
      return (periodo ? (h % 12) + (periodo === 'pm' ? 12 : 0) : h) * 60 + m;
    }
    static validar(fecha, agendas, doctorId, horaInicio, horaFin) {
      const error = message => ({valid:false, message});
      if (!fecha) return error('Seleccione una fecha');
      const hoy = new Date();
      if (fecha < Agenda.fechaISO(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) return error('No puedes crear agendas en fechas anteriores');
      const inicio = Agenda.minutos(horaInicio), fin = Agenda.minutos(horaFin);
      if (!Number.isFinite(inicio) || !Number.isFinite(fin) || inicio >= fin) return error('Seleccione una franja horaria válida');
      const propias = agendas.filter(a => String(a.doctorId) === String(doctorId) && a.fecha === fecha);
      if (propias.some(a => a.horaInicio === horaInicio && a.horaFin === horaFin)) return error('Ya existe una agenda con esa fecha y horario');
      if (propias.some(a => inicio < Agenda.minutos(a.horaFin) && fin > Agenda.minutos(a.horaInicio))) return error('Ya tienes una agenda registrada que se superpone con este horario');
      return {valid:true, message:''};
    }
    static turnos(agendas, fecha, doctorId, citas) {
      const horarios = new Set();
      agendas.filter(a => a.fecha === fecha && String(a.doctorId) === String(doctorId)).forEach(a => {
        for (let m = Agenda.minutos(a.horaInicio); m + 30 <= Agenda.minutos(a.horaFin); m += 30) {
          horarios.add(`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`);
        }
      });
      citas.filter(c => c.fechaDeseada === fecha && String(c.doctorId) === String(doctorId) && c.estado !== 'cancelada').forEach(c => horarios.delete(c.hora));
      return [...horarios].sort();
    }
  }
  class Cita {
    constructor(datos) { Object.assign(this, {id: Date.now(), ...datos, estado:'pendiente'}); }
  }
  class ServicioAgendas {
    constructor(repo) { this.repo = repo; }
    listar() { return this.repo.leer('agendas'); }
    guardar(usuario, fecha, inicio, fin) {
      const agendas = this.listar();
      const resultado = Agenda.validar(fecha, agendas, usuario.id, inicio, fin);
      if (resultado.valid) this.repo.guardar('agendas', [...agendas, new Agenda(usuario, fecha, inicio, fin)]);
      return resultado;
    }
    eliminar(id) { this.repo.guardar('agendas', this.listar().filter(a => a.id !== id)); }
    doctores(fecha) { return [...new Map(this.listar().filter(a => a.fecha === fecha).map(a => [a.doctorId,a])).values()]; }
    horarios(fecha, doctorId) { return Agenda.turnos(this.listar(), fecha, doctorId, this.repo.leer('citas')); }
  }
  class ServicioCitas {
    constructor(repo) { this.repo = repo; }
    listar() { return this.repo.leer('citas'); }
    reservar(datos) {
      const agendas = new ServicioAgendas(this.repo);
      if (!agendas.doctores(datos.fechaDeseada).some(a => String(a.doctorId) === String(datos.doctorId))) return 'El doctor seleccionado no tiene una agenda disponible para esta fecha';
      if (!datos.hora) return 'Debes seleccionar una hora para la cita';
      if (!agendas.horarios(datos.fechaDeseada, datos.doctorId).includes(datos.hora)) return 'Este horario ya está reservado o no está disponible. Selecciona otra hora';
      this.repo.guardar('citas', [...this.listar(), new Cita(datos)]);
      return null;
    }
    eliminar(id) { this.repo.guardar('citas', this.listar().filter(c => c.id !== id)); }
    paraUsuario(usuario) { return usuario.consultarCitas(this.listar()); }
  }
  const modelos = {RepositorioLocal, Usuario, Paciente, Doctor, Administrador, ServicioUsuarios, Agenda, Cita, ServicioAgendas, ServicioCitas};
  if (typeof module !== 'undefined' && module.exports) module.exports = modelos;
  else globalThis.SaludYa = modelos;
})();
