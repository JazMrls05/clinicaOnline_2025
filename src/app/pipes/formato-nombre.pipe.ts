import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatoNombre'
})
export class FormatoNombrePipe implements PipeTransform {

  transform(nombre: string): string {
    if(!nombre) return '';
    return nombre.toLowerCase().split(' ')
    .map(p => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
  }

}
