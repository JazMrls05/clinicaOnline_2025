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
      datosUsuario.especialidad = especialidad;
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
      datosUsuario.especialidad = especialidad;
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

    return { data, error };
  }

}
