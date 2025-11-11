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
import { HistoriaClinicaComponent } from '../historia-clinica/historia-clinica.component';
import { trigger, style, animate, transition } from '@angular/animations';

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


@Component({
  selector: 'app-seccion-usuarios',
  imports: [MatTableModule, CommonModule, MatIconModule, RouterLink, MatButtonModule,
    MatSlideToggleModule, MatCardModule, MatFormFieldModule, ReactiveFormsModule, FormsModule, MatInputModule, SpinnerComponent,
    MatPaginatorModule, HistoriaClinicaComponent],
  templateUrl: './seccion-usuarios.component.html',
  styleUrl: './seccion-usuarios.component.css',
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [   // Cuando aparece
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 }))
      ]),
      transition(':leave', [   // Cuando desaparece
        animate('300ms ease-out', style({ opacity: 0 }))
      ])
      ])
    ]
  })

export class SeccionUsuariosComponent implements OnInit {

  usuariosLista = new MatTableDataSource<any>([]);
  historiasPaciente: any[] = [];
  adminForm!: FormGroup;
  imagenAdminBase64 = '';
  usuarioSeleccionado: any = null;
  verHistoriaFlag= false;

  verHistoria: boolean = false;
  pacienteSeleccionado: any = null;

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

  async mostrarHistoria(paciente: any) {
    this.spinner.mostrar();
    try {
      this.pacienteSeleccionado = paciente;
      this.historiasPaciente = await this.supabase.getHistoriasPorPaciente(paciente.uid);
      this.verHistoria = true;
    } catch (error) {
      console.error('Error al cargar historia:', error);
      this.mostrarMensaje('No se pudieron cargar las historias');
    } finally {
      this.spinner.ocultar();
    }
  }

  cerrarHistoria() {
    this.verHistoriaFlag = false;
    this.usuarioSeleccionado = null;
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

  mostrarMensaje(mensaje: string, duracionMs: number = 3000) {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: duracionMs,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

async descargarExcelDatos() {
  const usuarios = await this.supabase.obtenerUsuarios(); // obtené todos los usuarios
  if (!usuarios || usuarios.length === 0) return;
  console.log(usuarios);

  const data = usuarios.map((u: any) => ({
    Perfil: u.perfil,
    Nombre: u.nombre,
    Apellido: u.apellido,
    Edad: u.edad,
    DNI: u.dni,
    Email: u.email,
    Obra_social: u.perfil === 'paciente' ? (u.obra_social) : '-',
    Especialidades: u.perfil === 'especialista'
      ? Array.isArray(u.especialidad) ? u.especialidad.join(', ') : u.especialidad || '-': '-', 
    Habilitado: u.perfil === 'especialista' ? (u.aprobado ? 'Sí' : 'No') : '-'
  }));

  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Usuarios');

  const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  saveAs(blob, `Usuarios_${new Date().toLocaleDateString()}.xlsx`);
}


}
