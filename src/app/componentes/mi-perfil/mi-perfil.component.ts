import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
//Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import Swal from 'sweetalert2';
import { SupabaseService } from '../../servicios/supabase.service';
import { SpinnerComponent } from "../spinner/spinner.component";
import { SpinnerService } from '../../servicios/spinner.service';

@Component({
  selector: 'app-mi-perfil',
  imports: [MatCardModule, MatButtonModule, CommonModule, MatIconModule, MatInputModule,
    RouterLink, FormsModule, SpinnerComponent],
  templateUrl: './mi-perfil.component.html',
  styleUrl: './mi-perfil.component.css'
})
export class MiPerfilComponent implements OnInit {

  usuario: any = null;
  diasSemana = ['Lunes', 'Martes','Miércoles','Jueves','Viernes','Sábado'];
  especialidades: string[] = [];
  horariosPorEspecialidad: {[esp: string]: any[]} = {};
  nuevoHorario: {[esp: string]: {dia:string, desde: string, hasta:string}} = {};

  constructor(private supabase: SupabaseService, private spinner: SpinnerService){}

  async ngOnInit(){
    this.spinner.mostrar();
    const usuarioActual = await this.supabase.getUsuarioActual();
    if(!usuarioActual) return;

    const { data } = await this.supabase.getUsuarioPorUID(usuarioActual.id);
    this.usuario = data;

    if (this.usuario?.perfil === 'especialista') {
      let espRaw = this.usuario.especialidad;

      // Si viene como string tipo JSON, parsealo
      if (typeof espRaw === 'string') {
        try {
          const parsed = JSON.parse(espRaw);
          espRaw = Array.isArray(parsed)
            ? parsed
            : espRaw.split(',').map((e: string) => e.trim());
        } catch {
          espRaw = espRaw.split(',').map((e: string) => e.trim());
        }
      }
      this.especialidades = Array.isArray(espRaw) ? espRaw : [espRaw];

      for (let esp of this.especialidades) {
        this.horariosPorEspecialidad[esp] = [];
        this.nuevoHorario[esp] = { dia: '', desde: '', hasta: '' };
      }

      const horariosGuardados = await this.supabase.obtenerHorariosEspecialista(this.usuario.uid);
      if (horariosGuardados && Object.keys(horariosGuardados).length > 0) {
        this.horariosPorEspecialidad = horariosGuardados;
      } else{
        for(let esp of this.especialidades){
          this.horariosPorEspecialidad[esp] = [];
        }
      }
    }
    this.spinner.ocultar();
  }

  agregarHorario(especialidad: string) {
    const nuevo = this.nuevoHorario[especialidad];
    if (!nuevo.dia || !nuevo.desde || !nuevo.hasta) {
      Swal.fire({
        icon: 'info',
        title: 'Atención',
        text: '¡Debes completar todos los campos para agregar un horario!',
        confirmButtonText: 'Aceptar',
        heightAuto: false
      });
      return;
    }

    // Validación de rango permitido
    const desde = nuevo.desde;
    const hasta = nuevo.hasta;
    const dia = nuevo.dia;

    // Reglas
    const limiteInicio = '08:00';
    const limiteFin = dia === 'Sábado' ? '14:00' : '19:00';

    if (desde < limiteInicio || hasta > limiteFin) {
      Swal.fire({
        icon: 'warning',
        title: 'Horario inválido',
        text: dia === 'Sábado'
          ? 'Los sábados solo podés elegir entre 08:00 y 14:00.'
          : 'De lunes a viernes los horarios válidos son entre 08:00 y 19:00.',
        confirmButtonText: 'Aceptar',
        heightAuto: false
      });
      return;
    }

    if (hasta <= desde) {
      Swal.fire({
        icon: 'error',
        title: 'Rango incorrecto',
        text: 'La hora de fin debe ser posterior a la de inicio.',
        confirmButtonText: 'Aceptar',
        heightAuto: false
      });
      return;
    }

    for (const [esp, horarios] of Object.entries(this.horariosPorEspecialidad)) {
      for (const h of horarios) {
        if (h.dia === dia) {
          const solapa = !(
            hasta <= h.desde || // termina antes
            desde >= h.hasta     // empieza después
          );
          if (solapa) {
            Swal.fire({
              icon: 'error',
              title: 'Conflicto de horario',
              text: `Ya existe un horario el ${dia} de ${h.desde} a ${h.hasta} en ${esp}.`,
              confirmButtonText: 'Aceptar',
              heightAuto: false
            });
            return;
          }
        }
      }
    }


    this.horariosPorEspecialidad[especialidad].push({ ...nuevo });
    this.nuevoHorario[especialidad] = { dia: '', desde: '', hasta: '' };
  }


  async guardarHorarios(){
    const hayHorarios = Object.values(this.horariosPorEspecialidad).some(lista=>lista.length > 0);
    if(!hayHorarios){
      Swal.fire({
      icon: 'info',
      title: 'Atención',
      text: '¡Debes agregar al menos un horario antes de guardar!',
      confirmButtonText: 'Aceptar',
      heightAuto: false
    });
    return;
    }
    this.spinner.mostrar();
    await this.supabase.guardarHorariosEspecialista(this.usuario.uid, this.horariosPorEspecialidad);
    this.spinner.ocultar();

    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: '¡Horarios guardados con éxito!',
      confirmButtonText: 'Aceptar',
      heightAuto: false
    });
  }

}
