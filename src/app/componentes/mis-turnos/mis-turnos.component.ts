import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../servicios/supabase.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SpinnerComponent } from "../spinner/spinner.component";
import { SpinnerService } from '../../servicios/spinner.service';
import { FiltroTurnosPipe } from '../../pipes/filtro-turnos.pipe';
import { FormsModule } from '@angular/forms';
import { EstadoDecoradoPipe } from '../../pipes/estado-decorado.pipe';
import { FormatoNombrePipe } from '../../pipes/formato-nombre.pipe';
import { ResaltarEstadoDirective } from '../../directives/resaltar-estado.directive';

@Component({
  selector: 'app-mis-turnos',
  standalone:true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule,
  SpinnerComponent, FiltroTurnosPipe, FormsModule, 
  EstadoDecoradoPipe, FormatoNombrePipe, ResaltarEstadoDirective],
  templateUrl: './mis-turnos.component.html',
  styleUrls: ['./mis-turnos.component.css']
})
export class MisTurnosComponent implements OnInit {
  perfilUsuario: 'paciente' | 'especialista' | 'admin' = 'paciente';
  usuarioActual: any;

  turnos: any[] = [];

  especialidadesUnicas: string[] = [];
  especialistasUnicos: string[] = [];
  pacientesUnicos: string[] = [];

  filtroGeneral = '';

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
    const { value: formValues } = await Swal.fire({
      title: 'Finalizar turno',
      html: `
        <style>
          .input-swal {
            height: 30px;
            border:none;
            background-color: #bccdcf6b; 
            border-radius:15px;
            font-size:medium;
            }
          #agregarDinamico{
            height:40px;
            background-color: #083737;
            font-size:larger;
            color: #b5c9c9;
            font-family: 'Consolas';
          }
          #agregarDinamico:hover{
            background-color: #e3ddccff;
            color: #0d4444ff;
            cursor:pointer;
          }

          .dinamicoRow input {
            height: 30px;
            border:none;
            background-color: #bccdcf6b; 
            border-radius:15px;
            margin-bottom:5px;
            font-size:medium;
          }
        </style>
        <div style="display:flex;flex-direction:column;gap:8px;text-align:left">
          <label>Peso (kg)</label>
          <input id="peso" type="number" class="input-swal" placeholder="Ej: 70">
          <label>Altura (cm)</label>
          <input id="altura" type="number" class="input-swal" placeholder="Ej: 175">
          <label>Temperatura (°C)</label>
          <input id="temperatura" type="number" class="input-swal" placeholder="Ej: 36.5">
          <label>Presión arterial</label>
          <input id="presion" type="text" class="input-swal" placeholder="Ej: 120/80">
          <label>Datos dinámicos (opcional)</label>
          <div id="dinamicosContainer">
            <div class="dinamicoRow">
              <input class="clave" placeholder="Dato">
              <input class="valor" placeholder="Valor">
            </div>
          </div>
          <button type="button" id="agregarDinamico">+ Agregar dato</button>
        </div>
      `,
      didOpen: () => {
        const btn = document.getElementById('agregarDinamico');
        btn?.addEventListener('click', () => {
          const container = document.getElementById('dinamicosContainer');
          const filas = container?.querySelectorAll('.dinamicoRow') || [];
            if (filas.length >= 3) {
            Swal.showValidationMessage('Solo podés agregar como máximo 3 datos dinámicos');
            return;
          }
          const div = document.createElement('div');
          div.className = 'dinamicoRow';
          div.innerHTML = `<input class="clave" placeholder="Dato">
                          <input class="valor" placeholder="Valor">`;
          container?.appendChild(div);
        });
      },
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Guardar historia clínica',
      heightAuto: false,
      preConfirm: () => {
        const presion = (document.getElementById('presion') as HTMLInputElement).value;
        if (!/^\d+\/\d+$/.test(presion)) {
          Swal.showValidationMessage('La presión debe tener formato: número/número');
          return false;
        }

        const dinamicosElems = Array.from(document.querySelectorAll('.dinamicoRow'));
        const dinamicos = dinamicosElems.map(row => {
          const clave = (row.querySelector('.clave') as HTMLInputElement).value;
          const valor = (row.querySelector('.valor') as HTMLInputElement).value;
          return clave && valor ? { [clave]: valor } : null; 
        }).filter(d => d !== null);

        return {
          peso: parseFloat((document.getElementById('peso') as HTMLInputElement).value),
          altura: parseFloat((document.getElementById('altura') as HTMLInputElement).value),
          temperatura: parseFloat((document.getElementById('temperatura') as HTMLInputElement).value),
          presion,
          dinamicos
        };
      }
    });

    if (!formValues) return;

    this.spinner.mostrar();
    await this.supabase.guardarHistoriaClinica(turno.id, formValues);

    const { value: resenia } = await Swal.fire({
      title: 'Reseña del paciente',
      input: 'textarea',
      inputLabel: 'Ingresá la reseña para el paciente',
      inputPlaceholder: 'Escribí tu reseña...',
      inputValidator: (value) => !value ? 'Debés escribir una reseña' : null,
      showCancelButton: false,
      confirmButtonText: 'Guardar reseña',
      heightAuto: false
    });

    if (!resenia) {
      this.spinner.ocultar();
      return;
    }

    await this.supabase.guardarResenia(turno.id, resenia);
    await this.cargarTurnos();
    this.spinner.ocultar();

    Swal.fire({
      title: 'Turno finalizado y reseña guardada',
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
