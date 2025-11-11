import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filtroTurnos',
  standalone: true
})
export class FiltroTurnosPipe implements PipeTransform {

  transform(turnos:any[], filtro: string, perfilUsuario: string): any[] {
    if (!turnos) return [];
    if (!filtro) return turnos;

    filtro = filtro.toLowerCase();

    return turnos.filter(t => {
      const campos = [
        t.especialidad,
        t.estado,
        perfilUsuario === 'especialista' ? t.paciente_nombre : t.especialista_nombre,
        t.fecha, `${t.desde} - ${t.hasta}`
      ];
      return campos.some(c => (c || '').toLowerCase().includes(filtro));
    })
  }

}
