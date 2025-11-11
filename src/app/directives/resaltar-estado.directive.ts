import { Directive, ElementRef, input, Input, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[resaltarEstado]'
})
export class ResaltarEstadoDirective implements OnChanges{

  @Input('resaltarEstado') estado: string = '';
  
  constructor(private el: ElementRef) {}

  ngOnChanges() {
    const color = {
      aceptado: '#4caf50',
      pendiente: '#ff9800',
      cancelado: '#f44336',
      rechazado: '#9e9e9e',
      realizado: '#2196f3'
    }[this.estado?.toLowerCase() || '#000'];
    this.el.nativeElement.style.background = `${color}`;
    this.el.nativeElement.style.padding = '2px 6px';
    this.el.nativeElement.style.borderRadius = '6px';
  }

}
