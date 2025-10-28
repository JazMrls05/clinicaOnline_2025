import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../servicios/supabase.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SpinnerComponent } from "../spinner/spinner.component";
import { SpinnerService } from '../../servicios/spinner.service';

@Component({
  selector: 'app-mis-turnos',
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, SpinnerComponent],
  templateUrl: './mis-turnos.component.html',
  styleUrls: ['./mis-turnos.component.css']
})
export class MisTurnosComponent implements OnInit {
  perfilUsuario: 'paciente' | 'especialista' | 'admin' = 'paciente';
  usuarioActual: any;

  turnos: any[] = [];
  turnosFiltrados: any[] = [];

  filtroEspecialidad = '';
  filtroPersona = '';

  especialidadesUnicas: string[] = [];
  especialistasUnicos: string[] = [];
  pacientesUnicos: string[] = [];

  constructor(private supabase: SupabaseService, private spinner: SpinnerService) {}

  async ngOnInit() {
    this.spinner.mostrar();
    this.usuarioActual = await this.supabase.getUsuarioActual();
    const { data } = await this.supabase.getUsuarioPorUID(this.usuarioActual.id);
    this.perfilUsuario = data.perfil;

    if (this.perfilUsuario === 'admin') {
      await this.cargarTurnosClinica();
    } else {
      await this.cargarTurnos();
    }
    this.spinner.ocultar();
  }

    async cargarTurnosClinica() {
    this.spinner.mostrar();
    this.turnos = await this.supabase.obtenerTurnosClinica();
    this.actualizarFiltros();
    this.filtrarTurnos();
    this.spinner.ocultar();
  }

  async cargarTurnos() {
    this.spinner.mostrar();
    if (this.perfilUsuario === 'paciente') {
      this.turnos = await this.supabase.obtenerTurnosPorPaciente(this.usuarioActual.id);
    } else {
      this.turnos = await this.supabase.obtenerTurnosPorEspecialista(this.usuarioActual.id);
    }

    this.actualizarFiltros();
    this.filtrarTurnos();
    this.spinner.ocultar();
  }

  actualizarFiltros() {
    const especialidades = this.turnos.map(t => t.especialidad);
    this.especialidadesUnicas = [...new Set(especialidades)];

    if (this.perfilUsuario === 'paciente' || this.perfilUsuario === 'admin') {

      const especialistas = this.turnos.map(t => t.especialista_nombre);
      this.especialistasUnicos = [...new Set(especialistas)];

    } else if (this.perfilUsuario === 'especialista') {
      const pacientes = this.turnos.map(t => t.paciente_nombre);
      this.pacientesUnicos = [...new Set(pacientes)];
    }
  }

  filtrarTurnos() {
    this.turnosFiltrados = this.turnos.filter(t =>
      (t.especialidad || '').toLowerCase().includes(this.filtroEspecialidad.toLowerCase()) &&
      ((this.perfilUsuario === 'paciente' || this.perfilUsuario === 'admin')
        ? (t.especialista_nombre || '').toLowerCase().includes(this.filtroPersona.toLowerCase())
        : (t.paciente_nombre || '').toLowerCase().includes(this.filtroPersona.toLowerCase()))
    );
  }

  limpiarFiltros() {
  this.filtroEspecialidad = '';
  this.filtroPersona = '';
  this.filtrarTurnos();
  }


  // Acciones
  async cancelarTurno(turno: any) {
    const { value: comentario } = await Swal.fire({
      title: 'Cancelar turno',
      input: 'textarea',
      inputLabel: '¿Por qué querés cancelar el turno?',
      inputPlaceholder: 'Escribí tu motivo...',
      showCancelButton: true,
      confirmButtonText: 'Cancelar turno',
      heightAuto:false
    });

    if (!comentario) return;
    this.spinner.mostrar();
    await this.supabase.cancelarTurno(turno.id, comentario);
    await this.cargarTurnos();
    this.spinner.ocultar();

    Swal.fire({
      title: 'Turno cancelado',
      icon: 'success',
      heightAuto: false
    });
  }

  async rechazarTurno(turno: any) {
    const { value: comentario } = await Swal.fire({
      title: 'Rechazar turno',
      input: 'textarea',
      inputLabel: '¿Por qué rechazás este turno?',
      inputPlaceholder: 'Escribí tu motivo...',
      showCancelButton: true,
      confirmButtonText: 'Rechazar turno',
      heightAuto:false
    });

    if (!comentario) return;
    this.spinner.mostrar();
    await this.supabase.rechazarTurno(turno.id, comentario);
    await this.cargarTurnos();
    this.spinner.ocultar();

    Swal.fire({
      title: 'Turno rechazado',
      icon: 'success',
      heightAuto: false
    });
  }

  async aceptarTurno(turno: any) {
    const confirmar = await Swal.fire({
      title: '¿Aceptar turno?',
      text: '¿Estás seguro de aceptar este turno?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      heightAuto:false
    });

    if (!confirmar.isConfirmed) return;
    this.spinner.mostrar();
    await this.supabase.aceptarTurno(turno.id);
    await this.cargarTurnos();
    this.spinner.ocultar();

    Swal.fire({
      title: 'Turno aceptado',
      icon: 'success',
      heightAuto: false
    });
  }

  async finalizarTurno(turno: any) {
    const { value: resenia } = await Swal.fire({
      title: 'Finalizar turno',
      input: 'textarea',
      inputLabel: 'Ingresá una reseña o diagnóstico',
      inputPlaceholder: 'Escribí tu comentario...',
      showCancelButton: true,
      confirmButtonText: 'Finalizar turno',
      heightAuto:false
    });

    if (!resenia) return;
    this.spinner.mostrar();
    await this.supabase.finalizarTurno(turno.id, resenia);
    await this.cargarTurnos();
    this.spinner.ocultar();

    Swal.fire({
    title: 'Turno finalizado',
    icon: 'success',
    heightAuto: false
    });
  }

  verResenia(turno: any) {
    Swal.fire({
      title: 'Reseña del especialista',
      text: turno.resenia,
      icon: 'info',
      heightAuto:false
    });
  }

  async completarEncuesta(turno: any) {
    const { value: respuesta } = await Swal.fire({
      title: 'Encuesta de atención',
      input: 'textarea',
      inputLabel: '¿Cómo fue tu experiencia?',
      inputPlaceholder: 'Escribí tu opinión...',
      showCancelButton: true,
      confirmButtonText: 'Enviar encuesta',
      heightAuto:false
    });

    if (!respuesta) return;
    this.spinner.mostrar();
    await this.supabase.completarEncuesta(turno.id, { respuesta });
    await this.cargarTurnos();
    this.spinner.ocultar();

    Swal.fire({
      title: 'Encuesta enviada',
      icon: 'success',
      heightAuto: false
    });
  }

  async calificarAtencion(turno: any) {
    const { value: comentario } = await Swal.fire({
      title: 'Calificar atención',
      input: 'textarea',
      inputLabel: '¿Cómo fue la atención del especialista?',
      inputPlaceholder: 'Escribí tu comentario...',
      showCancelButton: true,
      confirmButtonText: 'Enviar calificación',
      heightAuto:false
    });

    if (!comentario) return;
    this.spinner.mostrar();
    await this.supabase.calificarAtencion(turno.id, comentario);
    await this.cargarTurnos();
    this.spinner.ocultar();

    Swal.fire({
      title: 'Calificación enviada',
      icon: 'success',
      heightAuto: false
    });
  }

}
