import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Usuario } from '../../usuario';
import { Router, RouterLink } from '@angular/router';
//Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { SupabaseService } from '../../servicios/supabase.service';
import { MatIconModule } from '@angular/material/icon';
//Forms
import {MatFormFieldModule} from '@angular/material/form-field';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
//
import Swal from 'sweetalert2';
import { SpinnerComponent } from "../spinner/spinner.component";
import { SpinnerService } from '../../servicios/spinner.service';

@Component({
  selector: 'app-login',
  imports: [MatCardModule, MatIconModule, MatButtonModule, MatInputModule,
    MatFormFieldModule, FormsModule, ReactiveFormsModule, CommonModule,
    RouterLink, SpinnerComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  usuario!: Usuario;
  email:string = "";
  clave:string = "";
  loginForm: FormGroup;
  favOpen = false;

  constructor(private fBuilder: FormBuilder, private router: Router, 
    private supabase: SupabaseService, private spinner: SpinnerService){
    this.loginForm = this.fBuilder.group({
      email: ['', Validators.required],
      clave: ['', Validators.required]
    });
  }

  irA(path: string){
    this.router.navigateByUrl(path);
  }

async validarDatos() {
  this.email = this.email.trim();
  this.clave = this.clave.trim();

  if (!this.email || !this.clave) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Todos los campos son obligatorios.',
      heightAuto: false
    });
    return;
  }

  this.spinner.mostrar();

  try {
    const { data, error } = await this.supabase.iniciarSesion(this.email, this.clave);

    if (error) throw {error}

    const user = data.user;
    if (!user) throw new Error('No se pudo obtener el usuario autenticado');

    const { data: usuarioData, error: usuarioError } = await this.supabase
      .getUsuarioPorUID(user.id);

    if (usuarioError || !usuarioData) {
      throw new Error('No se pudo obtener el perfil del usuario');
    }

    if (usuarioData.perfil === 'especialista' && !usuarioData.aprobado) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso denegado',
        text: 'Tu cuenta de especialista no está habilitada.',
        heightAuto: false
      });
      return; 
    }

    const perfil = usuarioData.perfil; 

    switch (perfil) {
      case 'admin':
        this.irA('/usuarios');
        break;
      default:
        this.irA('/home');
        break;
    }

  } catch (e: any) {
    console.error(e);

    let mensaje = 'Ocurrió un error al iniciar sesión';

    if (e instanceof Error && e.message.includes('Email not confirmed')) {
      mensaje = 'Debes confirmar tu correo electrónico para habilitar tu cuenta.';
    }
    else if (e instanceof Error && e.message.includes('Invalid login credentials')) {
      mensaje = 'El correo o la clave no son correctos';
    }

    Swal.fire({
      icon: 'error',
      title: 'Error al iniciar sesión',
      text: mensaje,
      heightAuto: false
    });
  } finally{
    this.spinner.ocultar();
  }
}


toggleFav() {
  this.favOpen = !this.favOpen;
}

autocompletarPaciente(nombre: string) {
  switch(nombre) {
    case 'Jaz':
      this.email = 'jazminmereles05@gmail.com';
      this.clave = 'Paciente_jaz25';
      break;
    case 'Mclovin':
      this.email = 'juan@clinica.com';
      this.clave = '1234';
      break;
    case 'Jose':
      this.email = 'ana@clinica.com';
      this.clave = '1234';
      break;
  }
  this.loginForm.patchValue({ email: this.email, clave: this.clave });
}

autocompletarEspecialista(nombre: string) {
  switch(nombre) {
    case 'Geraldin':
      this.email = 'gerir28@hotmail.com';
      this.clave = 'Especialista_geraldin25';
      break;
    case 'David':
      this.email = 'dgsolutions23@gmail.com';
      this.clave = 'Especialista_david25';
      break;
  }
  this.loginForm.patchValue({ email: this.email, clave: this.clave });
}

autocompletarAdmin(nombre: string) {
  if(nombre === 'Admin') {
    this.email = 'kikivicario@gmail.com';
    this.clave = 'Administrador_pro25';
    this.loginForm.patchValue({ email: this.email, clave: this.clave });
  }
}
}
