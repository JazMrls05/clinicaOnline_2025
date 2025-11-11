import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {

  private supabase: SupabaseClient;

  constructor() { 
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  async getUsuarioActual(){
    const { data,error } = await this.supabase.auth.getUser();
    if(error) throw error;
    return data.user;
  }  

  async getPerfilUsuario() {
  const { data: userData, error } = await this.supabase.auth.getUser();
  if (error) throw error;
  const user = userData?.user;
  if (!user) return null;

  const { data: perfilData, error: perfilError } = await this.supabase
    .from('usuarios')
    .select('perfil')
    .eq('uid', user.id)
    .single();

  if (perfilError) throw perfilError;
  return perfilData?.perfil; 
}


async iniciarSesion(email: string, password: string) {
  const { data, error } = await this.supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;

  await this.supabase.auth.refreshSession();

  const { data: userData } = await this.supabase.auth.getUser();
  const user = userData?.user;

  if (!user) throw new Error('No se pudo obtener el usuario');

  if (!user?.email_confirmed_at) {
    return { error: { message: 'EMAIL_NO_VERIFICADO' } };
  }

  await this.supabase
    .from('usuarios')
    .update({ verificado: true })
    .eq('uid', user.id);


  await this.supabase.from('log_ingresos').insert([{ uid: user.id, fecha: new Date().toISOString() }]);
  return { data };
}

  async cerrarSesion(){
    return this.supabase.auth.signOut();
  }

  async registrar(datos:any){
    const {email, clave, nombre,apellido, edad, dni, perfil, obraSocial, especialidad} = datos;  

    const { data, error } = await this.supabase.auth.signUp({
      email,
      password: clave,
      options: {
        data: { nombre, apellido, perfil }, 
        emailRedirectTo: window.location.origin + '/login', 
      }
    });

    if (error) throw error;
    const user = data.user;

    const datosUsuario: any = {
      uid: user?.id,
      email,
      nombre,
      apellido,
      edad,
      dni,
      perfil,
      fecha_registro: new Date(),
      verificado: user?.email_confirmed_at ? true : false,
    };

    if (perfil === 'paciente') {
      datosUsuario.obra_social = obraSocial;
      datosUsuario.imagenes = datos.imagenes || [];
    } else if (perfil === 'especialista') {
      datosUsuario.especialidad = Array.isArray(especialidad) ? especialidad : [especialidad];
      datosUsuario.imagen = datos.imagen || '';
      datosUsuario.aprobado = false;
    }

    const { error: insertError } = await this.supabase
      .from('usuarios')
      .insert([datosUsuario]);

    if (insertError) throw insertError;

    return data; 
  }

  async dniExiste(dni: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('dni')
      .eq('dni', dni);

    if (error) throw error;
    
    return data && data.length > 0;
  }

  //#region SECCION USUARIOS
  async obtenerUsuarios() {
    const { data, error } = await this.supabase.from('usuarios')    
    .select('*').order('perfil', { ascending: true });  
    if (error) throw error;
    return data;  
  }

  async actualizarEstadoEspecialista(uid: string, nuevoEstado: boolean) {
    const { data, error } = await this.supabase
      .from('usuarios')
      .update({ aprobado: nuevoEstado })
      .eq('uid', uid);

    if (error) throw error;
    return data;
  }

  async registrarAdmin(datos:any){
    const {email, clave, nombre,apellido, edad, dni, perfil, obraSocial, especialidad} = datos;  

    const { data, error } = await this.supabase.auth.signUp({
      email,
      password: clave,
      options: {
        data: { nombre, apellido, perfil }, 
        emailRedirectTo: window.location.origin + '/login', 
      }
    });

    if (error) throw error;
    const user = data.user;

    const datosUsuario: any = {
      uid: user?.id,
      email,
      nombre,
      apellido,
      edad,
      dni,
      perfil,
      fecha_registro: new Date(),
      verificado: user?.email_confirmed_at ? true : false,
    };

    if (perfil === 'paciente') {
      datosUsuario.obra_social = obraSocial;
      datosUsuario.imagenes = datos.imagenes || [];
    } else if (perfil === 'especialista') {
      datosUsuario.especialidad = Array.isArray(especialidad) ? especialidad : [especialidad];
      datosUsuario.imagen = datos.imagen || '';
      datosUsuario.aprobado = true;
    } else if(perfil === 'admin'){
      datosUsuario.imagen = datos.imagen || '';
      datosUsuario.aprobado = true;
    }

    const { error: insertError } = await this.supabase
      .from('usuarios')
      .insert([datosUsuario]);

    if (insertError) throw insertError;

    return data; 
  }
//#endregion
  async getUsuarioPorUID(uid: string) {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('*')
      .eq('uid', uid)
      .single();

    if (error) throw error;
    return { data };
  }

  //#region MI-PERFIL
  async guardarHorariosEspecialista(uid:string, horarios: any): Promise<void>{
    const { data: existe } = await this.supabase.from('horarios').select('uid')
    .eq('uid',uid).maybeSingle();

    if(existe){
      const { error } = await this.supabase.from('horarios').update({data: horarios})
      .eq('uid', uid);
      if(error) throw error;
    }else{
      const { error } = await this.supabase.from('horarios').insert([{uid, data: horarios}]);
      if (error) throw error;
    }
  }

  async obtenerHorariosEspecialista(uid:string): Promise<any>{
    const { data, error} = await this.supabase.from('horarios').select('data')
    .eq('uid',uid).single();

    if (error && error.code !== 'PGRST116') throw error;
    return data ? data.data : {};
  }
  //#endregion

  //#region SOLICITAR TURNO
  async getPacientes(){
    const { data, error } = await this.supabase.from('usuarios')
    .select('*').eq('perfil','paciente');
    if (error) throw error;
    return data || [];
  }

  async getEspecialistaPorEspecialidad(especialidad: string):Promise<any[]>{
    const { data: especialistas, error } = await this.supabase
    .from('usuarios')
    .select('*')
    .eq('perfil', 'especialista')
    .eq('aprobado', true)
    .contains('especialidad', [especialidad]);

    if (error) throw error;

    const resultado: any[] = [];

    for(const esp of especialistas){
      const horarios = await this.obtenerHorariosEspecialista(esp.uid);
      if(horarios && horarios[especialidad] && horarios[especialidad].length > 0){
        resultado.push({...esp, horarios: horarios?.[especialidad] || []});
      }
    }

    return resultado;
  }

  async guardarTurno(turno: any): Promise<void>{
    const { error } = await this.supabase.from('turnos').insert([turno]);
    if (error) throw error; 
  }

  async obtenerTurnosConfirmados(especialista_uid: string, fecha: string): Promise<any[]> {
    const { data, error } = await this.supabase
      .from('turnos')
      .select('desde, hasta')
      .eq('especialista_uid', especialista_uid)
      .eq('fecha', fecha);

    if (error) throw error;
    return data || [];
  }
  //#endregion
  //#region MIS TURNOS
  async obtenerTurnosPorPaciente(uid: string): Promise<any[]> {
    const { data, error } = await this.supabase
      .from('turnos')
      .select(`
        id,
        especialidad,
        fecha,
        desde,
        hasta,
        estado,
        resenia,
        encuesta,
        calificacion,
        usuarios_especialista:especialista_uid(nombre, apellido)
      `)
      .eq('paciente_uid', uid)
      .order('fecha', { ascending: true });

    if (error) throw error;

    return (data || []).map(t => {
      const especialista = Array.isArray(t.usuarios_especialista)
        ? t.usuarios_especialista[0]
        : t.usuarios_especialista;

      return {
        ...t,
        especialista_nombre: especialista
          ? `${especialista.nombre} ${especialista.apellido}`
          : ''
      };
    });
  }

  async obtenerTurnosPorEspecialista(uid: string): Promise<any[]> {
  const { data, error } = await this.supabase
    .from('turnos')
    .select(`
      id,
      especialidad,
      fecha,
      desde,
      hasta,
      estado,
      resenia,
      encuesta,
      calificacion,
      usuarios_paciente:paciente_uid(nombre, apellido)
      `)
    .eq('especialista_uid', uid)
    .order('fecha', { ascending: true });

    if (error) throw error;

    return (data || []).map(t => {
      const paciente = Array.isArray(t.usuarios_paciente)
        ? t.usuarios_paciente[0]
        : t.usuarios_paciente;

      return {
        ...t,
        paciente_nombre: paciente
          ? `${paciente.nombre} ${paciente.apellido}`
          : ''
      };
    });
  }

  async obtenerTurnosClinica(): Promise<any[]> {
  const { data, error } = await this.supabase
    .from('turnos')
    .select(`
      id,
      especialidad,
      fecha,
      desde,
      hasta,
      estado,
      comentario_cancelacion,
      comentario_rechazo,
      resenia,
      encuesta,
      calificacion,
      usuarios_especialista:especialista_uid(nombre, apellido),
      usuarios_paciente:paciente_uid(nombre, apellido)
    `)
    .order('fecha', { ascending: true });

  if (error) throw error;

  return (data || []).map(t => {
    const especialista = Array.isArray(t.usuarios_especialista)
      ? t.usuarios_especialista[0]
      : t.usuarios_especialista;

    const paciente = Array.isArray(t.usuarios_paciente)
      ? t.usuarios_paciente[0]
      : t.usuarios_paciente;

    return {
      ...t,
      especialista_nombre: especialista
        ? `${especialista.nombre} ${especialista.apellido}`
        : '',
      paciente_nombre: paciente
        ? `${paciente.nombre} ${paciente.apellido}`
        : ''
      };
    });
  }



  async cancelarTurno(turnoId: number, comentario: string): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({ estado: 'Cancelado', comentario_cancelacion: comentario })
      .eq('id', turnoId);

    if (error) throw error;
  }

  async rechazarTurno(turnoId: number, comentario: string): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({ estado: 'Rechazado', comentario_rechazo: comentario })
      .eq('id', turnoId);

    if (error) throw error;
  }

  async aceptarTurno(turnoId: number): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({ estado: 'Aceptado' })
      .eq('id', turnoId);

    if (error) throw error;
  }
  
  async finalizarTurno(turnoId: number, resenia: string): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({ estado: 'Realizado', resenia })
      .eq('id', turnoId);

    if (error) throw error;
  }

  async completarEncuesta(turnoId: number, encuesta: any): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({ encuesta })
      .eq('id', turnoId);

    if (error) throw error;
  }

  async calificarAtencion(turnoId: number, calificacion: string): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({ calificacion })
      .eq('id', turnoId);

    if (error) throw error;
  }

  async guardarResenia(turnoId: string, resenia: string): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({ resenia })
      .eq('id', turnoId);

    if (error) throw error;
  }

  //#endregion

  //#region HISTORIAL CLIN.

  async getPacientesAtendidos(especialista_uid: string): Promise<any[]> {
    const { data, error } = await this.supabase
      .from('turnos')
      .select('paciente_uid')
      .eq('especialista_uid', especialista_uid)
      .eq('estado', 'Realizado')
      .not('paciente_uid', 'is', null);

    if (error) throw error;
    const uids = Array.from(new Set((data || []).map((d: any) => d.paciente_uid)));
    if (uids.length === 0) return [];

    const { data: usuarios, error: err2 } = await this.supabase
      .from('usuarios')
      .select('uid, nombre, apellido')
      .in('uid', uids);

    if (err2) throw err2;
    return usuarios || [];
  }

  // Obtener historias clínicas de un paciente atendido por este especialista
  async getHistoriasPorPaciente(paciente_uid: string): Promise<any[]> {
    const { data: turnos, error: errorTurnos } = await this.supabase
      .from('turnos')
      .select('id, fecha, desde, hasta, especialidad, especialista_uid, peso, altura, temperatura, presion, dinamicos,resenia')
      .eq('paciente_uid', paciente_uid)
      .eq('estado', 'Realizado')
      .order('fecha', { ascending: true });

    if (errorTurnos) throw errorTurnos;

    const historias = [];

    for (const t of turnos) {
      // Parsear datos dinámicos
      let dinamicosParseados: any[] = [];
      try {
        if (typeof t.dinamicos === 'string') {
          const obj = JSON.parse(t.dinamicos);
          dinamicosParseados = Object.entries(obj).map(([clave, valor]) => ({ clave, valor }));
        } else if (Array.isArray(t.dinamicos)) {
          dinamicosParseados = t.dinamicos.map((d: any) =>
            typeof d === 'object'
              ? { clave: Object.keys(d)[0], valor: Object.values(d)[0] }
              : { clave: 'Dato', valor: d }
          );
        } else if (typeof t.dinamicos === 'object' && t.dinamicos !== null) {
          dinamicosParseados = Object.entries(t.dinamicos).map(([clave, valor]) => ({ clave, valor }));
        }
      } catch {
        dinamicosParseados = [];
      }

      // Obtener nombre del especialista
      let nombreEspecialista = 'No asignado';
      if (t.especialista_uid) {
        const { data: espData, error: espError } = await this.supabase
          .from('usuarios')
          .select('nombre, apellido')
          .eq('uid', t.especialista_uid)
          .single();

        if (!espError && espData) {
          nombreEspecialista = `${espData.nombre} ${espData.apellido}`;
        }
      }

      historias.push({
        ...t,
        fechaHora: `${t.fecha} ${t.desde} - ${t.hasta}`,
        dinamicos: dinamicosParseados,
        especialista: nombreEspecialista
      });
    }

    return historias;
  }

  // Guardar la historia clínica dentro de un turno (cuando el espec finaliza)
  async guardarHistoriaClinica(turnoId: number, historia: any): Promise<void> {
    const { error } = await this.supabase
      .from('turnos')
      .update({
        peso: historia.peso,
        altura: historia.altura,
        temperatura: historia.temperatura,
        presion: historia.presion,
        dinamicos: historia.dinamicos,
        estado: 'Realizado'
      })
      .eq('id', turnoId);

    if (error) throw error;
  }

  //#endregion


  //#region ESTADÍSTICAS
  async obtenerLogingresos(): Promise<any[]>{
    const { data,error } = await this.supabase.from('log_ingresos')
    .select('uid, fecha').order('fecha', { ascending: false });

    if (error) throw error;

    const uids = Array.from(new Set(data.map(d => d.uid)));
    const { data: usuarios, error: err2 } = await this.supabase.from('usuarios')
    .select('uid,nombre, apellido').in('uid', uids);

    if (err2) throw err2;

    return data.map(log => {
      const usuario = usuarios.find(u => u.uid === log.uid);
      return {
        usuario: usuario ? `${usuario.nombre} ${usuario.apellido}` : 'Desconocido',
        fecha: log.fecha
      };
    });
  }

  //#endregion
}
