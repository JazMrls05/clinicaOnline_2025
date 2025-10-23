import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
// Angular Material
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {MatCardModule} from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
// Reactive Forms
import {MatFormFieldModule} from '@angular/material/form-field';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import { SupabaseService } from '../../servicios/supabase.service';
import Swal from 'sweetalert2';
import { SpinnerService } from '../../servicios/spinner.service';
import { SpinnerComponent } from "../spinner/spinner.component";

@Component({
  selector: 'app-seccion-usuarios',
  imports: [MatTableModule, CommonModule, MatIconModule, RouterLink, MatButtonModule,
    MatSlideToggleModule, MatCardModule, MatFormFieldModule, ReactiveFormsModule, FormsModule, MatInputModule, SpinnerComponent,
    MatPaginatorModule],
  templateUrl: './seccion-usuarios.component.html',
  styleUrl: './seccion-usuarios.component.css'
})
export class SeccionUsuariosComponent implements OnInit {

  usuariosLista = new MatTableDataSource<any>([]);

  adminForm!: FormGroup;
  imagenAdminBase64 = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private supabase:SupabaseService, private spinner: SpinnerService,
    private snackBar: MatSnackBar, private fBuilder: FormBuilder){
    this.usuariosLista.paginator = this.paginator;
    this.adminForm = this.fBuilder.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      edad: ['', Validators.compose([
        Validators.required , Validators.min(1)])],
      dni: ['', Validators.compose([
        Validators.required , Validators.minLength(7), Validators.maxLength(8)])],
      email: ['', [Validators.required, Validators.email]],
      clave: ['',[Validators.required , Validators.minLength(6)]],
      imagen:[null]
      });
  }

async ngOnInit() {
  this.spinner.mostrar();
  try {
    const usuarios = await this.supabase.obtenerUsuarios();
    this.usuariosLista.data = usuarios;
    this.usuariosLista.paginator = this.paginator;
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    this.mostrarMensaje('Error al cargar usuarios');
  } finally {
    this.spinner.ocultar();
  }
}

  //Sección usuarios TABLA
  async cambiarEstadoEspecialista(usuario: any){
    this.spinner.mostrar();
    try{
      const nuevoEstado = !usuario.aprobado;
      await this.supabase.actualizarEstadoEspecialista(usuario.uid, nuevoEstado);
      usuario.aprobado = nuevoEstado;
      this.mostrarMensaje(`Especialista ${nuevoEstado ? 'habilitado' : 'deshabilitado'}`);
    }catch(error){
      console.error('Error al cambiar estado del especialista', error);
      this.mostrarMensaje('Error al actualizar estado');
    }finally{
      this.spinner.ocultar();
    }
  }

  // Sección usuarios AÑADIR ADMIN

  // async onImagenAdminSeleccionada(event: any){
  //   const archivo = event.target.files[0];
  //   if(!archivo) return;
  //   this.imagenAdminBase64 = await this.convertirABase64(archivo);
  // }

  // convertirABase64(archivo: File): Promise<string>{
  //   return new Promise((resolve, reject) => {
  //     const lector = new FileReader();
  //     lector.readAsDataURL(archivo);
  //     lector.onload = () => resolve(lector.result as string);
  //     lector.onerror = error => reject(error);
  //   });
  // }


  // async validarDatos(){
  //     const nombre = this.adminForm.get('nombre')?.value?.trim() || '';
  //     const apellido = this.adminForm.get('apellido')?.value?.trim() || '';

  //     this.adminForm.get('nombre')?.setValue(nombre);
  //     this.adminForm.get('apellido')?.setValue(apellido);
  //   if (this.adminForm.valid) {
  //       const datos = this.adminForm.value;
  //       const datosUsuario: any = {
  //         ...datos, 
  //         imagen: this.imagenAdminBase64
  //       };

  //   if (!this.imagenAdminBase64){
  //         this.mostrarMensaje('Debes subir la imagen de perfil del administrador');
  //         return;
  //     }

  //     this.spinner.mostrar();
  //   try{
  //       await this.supabase.registrarAdmin(datosUsuario);
  //       Swal.fire({
  //         icon: 'success',
  //         title: '¡¡Usuario registrado!!',
  //         text: 'Se ha creado un usuario con perfil de Administrador.Confirme su correo electrónico',
  //           heightAuto: false
  //       });
  //       this.adminForm.reset();
  //       datosUsuario.imagen = null;

  //     }catch(error){
  //       Swal.fire({
  //         icon: 'error',
  //         title: 'Error al registrar',
  //         text: 'Algo salió mal',
  //           heightAuto: false
  //       });
  //       console.error('Error al registrar: ', error);
  //     }finally{
  //       this.spinner.ocultar();
  //     }
  //   }else{
  //     this.adminForm.markAllAsTouched();
  //     this.mostrarMensaje('Completa los campos!!');
  //   }
  // }

  // // EXTRA
  mostrarMensaje(mensaje: string, duracionMs: number = 3000) {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: duracionMs,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }
}
