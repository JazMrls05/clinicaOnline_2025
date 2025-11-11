import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
// Forms
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
// Service
import { SupabaseService } from '../../servicios/supabase.service';
import { RouterLink } from '@angular/router';
import { SpinnerComponent } from "../spinner/spinner.component";
import { SpinnerService } from '../../servicios/spinner.service';
import { AgrandarDirective } from "../../directives/agrandar.directive";

@Component({
  selector: 'app-solicitar-turno',
  imports: [MatCardModule, MatButtonModule, CommonModule, MatIconModule,
    MatSelectModule, FormsModule, MatFormFieldModule, RouterLink, SpinnerComponent, MatTooltipModule, AgrandarDirective],
  templateUrl: './solicitar-turno.component.html',
  styleUrl: './solicitar-turno.component.css'
})
export class SolicitarTurnoComponent implements OnInit{

  especialidades: string[] = [
    'Cardiología','Dermatología','Clínica Médica','Nutrición','Pediatría','Neumonología','Obstetricia',
    'Ginecología','Otorrinolaringología','Urología','Traumatología','Neurología','Oftalmología',
    'Flebología','Kinesiología','Alergia','Cirugía','Diabetología','Gastroenterología','Hepatología',
    'Hematología','Infectología','Oncología','Nefrología','Psicología'
  ];

  especialistas: any[] = [];
  pacientes: any[] = [];
  horariosEspecialistaPorEspecialidad:any = {};
  esAdmin = false;
  usuario: any;

  especialidadSeleccionada = '';
  especialistaSeleccionado:any = null;
  pacienteSeleccionado = '';

  fechaSeleccionada = '';
  horarioSeleccionado: any = null;
  fechasDisponibles: string[] = [];
  horariosDisponibles: any[] = [];
  sinFechasDisponibles = false;

  constructor(private supabase: SupabaseService, private cdr: ChangeDetectorRef, private spinner: SpinnerService){}

  async ngOnInit(){
    this.spinner.mostrar();
    const user = await this.supabase.getUsuarioActual();
    if (!user){
      this.spinner.ocultar();
      return;
    } 

    const { data } = await this.supabase.getUsuarioPorUID(user.id);
    this.usuario = data;
    this.esAdmin = this.usuario.perfil === 'admin';

    if(this.esAdmin){
      this.pacientes = await this.supabase.getPacientes();
    }
    this.fechasDisponibles = this.getFechasProximos15Dias();
    this.spinner.ocultar();
  }

  onImgError(event: any) {
    const defaultSrc = 'assets/especialidades/default.jpg';
    if (event.target.src.endsWith('default.jpg')) return;
    event.target.src = defaultSrc;
  }



  async actualizarHorariosDisponibles() {
    this.spinner.mostrar();
    this.horariosDisponibles = await this.getHorariosDisponiblesPara(this.fechaSeleccionada);
    this.cdr.detectChanges();
    this.spinner.ocultar();
  }

  getFechasProximos15Dias(): string[] {
    const fechas: string[] = [];
    const hoy = new Date();
    const diasValidos = this.getDiasDisponiblesDelEspecialista();

    for (let i = 0; i < 15; i++) {
      const fecha = new Date(hoy);
      fecha.setDate(hoy.getDate() + i);

      const diaSemana = fecha.toLocaleDateString('es-AR', { weekday: 'long' }).toLowerCase();

      if (!diasValidos.includes(diaSemana)) continue;

      const esHoy = fecha.getDate() === hoy.getDate() &&
        fecha.getMonth() === hoy.getMonth() &&
        fecha.getFullYear() === hoy.getFullYear();

      if (esHoy) {
        const horarios = Array.isArray(this.especialistaSeleccionado.horarios)
          ? this.especialistaSeleccionado.horarios
          : this.especialistaSeleccionado.horarios?.data || [];

        const horarioHoy = horarios.find((h:any) => h.dia?.toLowerCase().trim() === diaSemana);
        if (horarioHoy) {
          const hasta = this.aMinutos(horarioHoy.hasta);
          const minutosAhora = hoy.getHours() * 60 + hoy.getMinutes();
          if (minutosAhora >= hasta) continue;
        }
      }

      const fechaStr = `${diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1)} ${fecha.toLocaleDateString('es-AR')}`;
      fechas.push(fechaStr);
    }

    this.sinFechasDisponibles = fechas.length === 0;
    return fechas;
  }

  getDiasDisponiblesDelEspecialista(): any[] {
    if (!this.especialistaSeleccionado || !this.especialistaSeleccionado.horarios) return [];

    const horarios = Array.isArray(this.especialistaSeleccionado.horarios)
      ? this.especialistaSeleccionado.horarios
      : this.especialistaSeleccionado.horarios?.data || [];

    const dias = horarios
      .map((h: any) => h.dia?.toLowerCase().trim())
      .filter(Boolean);

    return [...new Set(dias)];
  }

  async getHorariosDisponiblesPara(fechaSeleccionada: string): Promise<any[]> {
    if (!this.especialistaSeleccionado || !this.especialidadSeleccionada || !fechaSeleccionada) return [];

    const partes = fechaSeleccionada.trim().split(/\s+/);
    if (partes.length < 2) return [];

    const diaTexto = partes[0].toLowerCase();
    const fechaTexto = partes.slice(1).join(' ');
    const [dia, mes, año] = fechaTexto.split('/');
    const fecha = new Date(Number(año), Number(mes) - 1, Number(dia));    
    if (isNaN(fecha.getTime())) return [];

    const hoy = new Date();
    const esHoy = fecha.getDate() === hoy.getDate() &&
      fecha.getMonth() === hoy.getMonth() &&
      fecha.getFullYear() === hoy.getFullYear();

    const minutosAhora = hoy.getHours() * 60 + hoy.getMinutes();

    const horarios = Array.isArray(this.especialistaSeleccionado.horarios)
      ? this.especialistaSeleccionado.horarios
      : this.especialistaSeleccionado.horarios?.data || [];

    const turnosOcupados = await this.supabase.obtenerTurnosConfirmados(
      this.especialistaSeleccionado.uid,
      fechaSeleccionada
    );

    const disponibles: any[] = [];

    for (const h of horarios) {
      if (!h?.dia || !h?.desde || !h?.hasta) continue;
      if (h.dia.toLowerCase().trim() !== diaTexto) continue;

      const desde = this.aMinutos(h.desde);
      const hasta = this.aMinutos(h.hasta);
      if (isNaN(desde) || isNaN(hasta) || desde >= hasta) continue;

      if (esHoy && minutosAhora >= hasta) continue;

      let t = desde;
      let contador = 0;

      while (t < hasta && contador < 100) {
        const bloqueDesde = t;
        const bloqueHasta = Math.min(t + 30, hasta);

        const seSolapa = turnosOcupados.some((turno: any) => {
          const ocupadoDesde = this.aMinutos(turno.desde);
          const ocupadoHasta = this.aMinutos(turno.hasta);
          return (
            (bloqueDesde >= ocupadoDesde && bloqueDesde < ocupadoHasta) ||
            (bloqueHasta > ocupadoDesde && bloqueHasta <= ocupadoHasta) ||
            (bloqueDesde <= ocupadoDesde && bloqueHasta >= ocupadoHasta)
          );
        });

        const bloqueYaPaso = esHoy && bloqueDesde <= minutosAhora;

        if (!seSolapa && !bloqueYaPaso) {
          disponibles.push({
            desde: this.aHora(bloqueDesde),
            hasta: this.aHora(bloqueHasta),
          });
        }

        t += 30;
        contador++;
      }
    }

    return disponibles;
  }

  private aMinutos(hora: string): number {
    if (!hora || typeof hora !== 'string') return NaN;
    const [h, m] = hora.split(':').map(Number);
    return isNaN(h) || isNaN(m) ? NaN : h * 60 + m;
  }

  private aHora(minutos: number): string {
    const h = Math.floor(minutos / 60).toString().padStart(2, '0');
    const m = (minutos % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  async cargarEspecialistas(){
    this.spinner.mostrar();
    this.especialistas = [];
    this.especialistaSeleccionado = null;
    this.horarioSeleccionado = null;
    if(!this.especialidadSeleccionada) return;

    this.especialistas = await this.supabase.getEspecialistaPorEspecialidad(this.especialidadSeleccionada);
    this.cdr.detectChanges();

    if (this.especialistas.length > 0) {
      this.especialistaSeleccionado = this.especialistas[0];
      this.fechasDisponibles = this.getFechasProximos15Dias();
      this.actualizarHorariosDisponibles();
    }
    this.spinner.ocultar();
  }

  async confirmarTurno(){
    if(!this.especialidadSeleccionada || !this.especialistaSeleccionado || !this.fechaSeleccionada || !this.horarioSeleccionado){
      Swal.fire({ 
        icon: 'error',
        title: 'Error', 
        text: '¡Completá todos los campos!',
        confirmButtonText: 'Aceptar',
        heightAuto: false });
      return;
    }

    const turno = {
      especialidad: this.especialidadSeleccionada,
      especialista_uid: this.especialistaSeleccionado.uid,
      paciente_uid: this.esAdmin ? this.pacienteSeleccionado : this.usuario.uid,
      fecha: this.fechaSeleccionada,
      desde: this.horarioSeleccionado.desde,
      hasta: this.horarioSeleccionado.hasta,
      estado: 'Pendiente',
    };

    try{
      Swal.fire({
        icon: 'info',
        title: 'Confirmar turno',
        html: `
          <strong>Especialidad:</strong> ${this.especialidadSeleccionada}<br>
          <strong>Especialista:</strong> ${this.especialistaSeleccionado.nombre} ${this.especialistaSeleccionado.apellido}<br>
          <strong>Fecha:</strong> ${this.fechaSeleccionada}<br>
          <strong>Horario:</strong> ${this.horarioSeleccionado.desde} - ${this.horarioSeleccionado.hasta}<br>
          ${this.esAdmin ? `<strong>Paciente:</strong> ${this.getNombrePaciente(this.pacienteSeleccionado)}<br>` : ''}
        `,
        showCancelButton: true,
        confirmButtonText: 'Confirmar',
        cancelButtonText: 'Cancelar',
        heightAuto: false
      }).then(async (result) => {
        if (result.isConfirmed) {
          this.spinner.mostrar();
          await this.supabase.guardarTurno(turno);
          this.spinner.ocultar();
          Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: '¡Turno guardado con éxito!',
            confirmButtonText: 'Aceptar',
            heightAuto: false
          });
          this.especialidadSeleccionada = '';
          this.especialistaSeleccionado = null;
          this.fechaSeleccionada = '';
          this.horarioSeleccionado = null;
          this.horariosDisponibles = [];
          this.fechasDisponibles = [];
          this.sinFechasDisponibles = false;
          this.cdr.detectChanges();
          }
        });
    }catch(error){
      Swal.fire({ 
        icon: 'error',
        title: 'Error', 
        text: 'Algo salió mal al guardar el turno',
        confirmButtonText: 'Aceptar',
        heightAuto: false });
        console.error(error);
    }
  }

    getNombrePaciente(uid: string): string {
    const paciente = this.pacientes.find(p => p.uid === uid);
    return paciente ? `${paciente.nombre} ${paciente.apellido}` : 'Paciente desconocido';
  }

  formatearNombre(nombre: string): string {
    return nombre
      .toLowerCase()
      .normalize('NFD') // separa letras de tildes
      .replace(/[\u0300-\u036f]/g, '') // elimina tildes
      .replace(/\s+/g, '-'); // reemplaza espacios por guiones
  }

}
