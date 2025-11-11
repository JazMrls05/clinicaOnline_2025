import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estadoDecorado'
})
export class EstadoDecoradoPipe implements PipeTransform {

  transform(estado: string): string {
    switch(estado?.toLowerCase()){
      case 'aceptado': return '✅Aceptado';
      case 'pendiente': return '🕒Pendiente';
      case 'cancelado': return '❌Cancelado';
      case 'rechazado': return '🚫Rechazado';
      case 'realizado': return '✔️Realizado';
      default: return estado;
    }
  }

}
