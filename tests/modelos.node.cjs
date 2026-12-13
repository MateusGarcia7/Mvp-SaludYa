const test = require('node:test');
const assert = require('node:assert/strict');
const {RepositorioLocal, Usuario, Paciente, Doctor, Administrador, ServicioUsuarios, Agenda, ServicioAgendas, ServicioCitas, Cita} = require('../js/modelos.js');
function repositorio() {
  const memoria = new Map();
  return new RepositorioLocal({getItem:k=>memoria.get(k) ?? null,setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k)});
}
const datos = {name:'Paciente Demo', email:'demo@example.com',password:'clave',confirmPassword:'clave',edad:'25',genero:'Masculino',documentType:'CC',documentNumber:'1234'};
const fecha = '2099-12-20';
const doctor = {id:1,nombre:'Doctor Demo',role:'doctor'};
test('registro, duplicados, autenticación y sesión',()=>{
 const repo=repositorio(), usuarios=new ServicioUsuarios(repo);
 assert.equal(usuarios.registrar({...datos, name:''}),'Todos los campos son obligatorios');
 assert.equal(usuarios.registrar({...datos,confirmPassword:'otra'}),'Las contraseñas no coinciden');
 assert.equal(usuarios.registrar(datos),null);
 assert.equal(usuarios.registrar(datos),'El correo ya está registrado');
 const u=usuarios.autenticar(datos.email,datos.password,['paciente']);
 assert.ok(u instanceof Paciente); assert.ok(u instanceof Usuario);
 assert.equal(usuarios.autenticar(datos.email,'mal',['paciente']),null);
 assert.equal(usuarios.autenticar(datos.email,datos.password,['doctor']),null);
 usuarios.iniciarSesion(u); assert.equal(repo.leer('usuarioLogueado').role,'paciente');
 usuarios.cerrarSesion(); assert.equal(repo.leer('usuarioLogueado',null),null);
 usuarios.crearAdminPorDefecto(); usuarios.crearAdminPorDefecto(); assert.equal(repo.leer('usuarios').length,2);
 assert.ok(usuarios.autenticar('admin@admin.com','admin123',['admin']) instanceof Administrador);
});
test('agendas, validación, superposición y eliminación',()=>{
 const repo=repositorio(), agendas=new ServicioAgendas(repo);
 assert.equal(agendas.guardar(doctor,null,'06:00 am','08:00 am').valid,false);
 assert.equal(agendas.guardar(doctor,'2000-01-01','06:00 am','08:00 am').valid,false);
 assert.equal(agendas.guardar(doctor,fecha,'08:00 am','06:00 am').valid,false);
 assert.equal(agendas.guardar(doctor,fecha,'06:00 am','08:00 am').valid,true);
 assert.match(agendas.guardar(doctor,fecha,'06:00 am','08:00 am').message,/Ya existe/);
 assert.match(agendas.guardar(doctor,fecha,'07:00 am','09:00 am').message,/superpone/);
 assert.deepEqual(agendas.horarios(fecha,1),['06:00','06:30','07:00','07:30']);
 assert.equal(Agenda.minutos('07:00 pm'),1140);
 agendas.eliminar(agendas.listar()[0].id); assert.equal(agendas.listar().length,0);
});
test('reserva, turno ocupado, turno inexistente y eliminación',()=>{
 const repo=repositorio(), agendas=new ServicioAgendas(repo), citas=new ServicioCitas(repo);
 agendas.guardar(doctor,fecha,'06:00 am','08:00 am');
 const datosCita={paciente:'Paciente Demo',cc:'1234',doctorId:1,doctor:'Doctor Demo',fechaDeseada:fecha,hora:'06:00',tipoAtencion:'Consulta',motivoConsulta:'Prueba'};
 assert.equal(citas.reservar(datosCita),null);
 assert.match(citas.reservar(datosCita),/reservado/);
 assert.match(citas.reservar({...datosCita,hora:'09:00'}),/no está disponible/);
 assert.match(citas.reservar({...datosCita,doctorId:3}),/no tiene una agenda/);
 assert.deepEqual(agendas.horarios(fecha,1),['06:30','07:00','07:30']);
 assert.equal(citas.listar()[0].estado,'pendiente');
 assert.ok(new Cita(datosCita) instanceof Cita);
 citas.eliminar(citas.listar()[0].id); assert.equal(citas.listar().length,0);
});
test('herencia y polimorfismo según el rol',()=>{
 const paciente = new Paciente(datos), doctor = new Doctor({id:1,name:'Dr'}), admin = new Administrador({id:2,name:'Admin'});
 const citas = [{doctorId:1,paciente:datos.name},{doctorId:2,paciente:'Otro'}];
 assert.equal(paciente.puedeCrearAgenda(),false); assert.equal(doctor.puedeCrearAgenda(),true);
 assert.deepEqual(paciente.consultarCitas(citas),[citas[0]]);
 assert.deepEqual(doctor.consultarCitas(citas),[citas[0]]);
 assert.deepEqual(admin.consultarCitas(citas),citas);
});
