import { Directive, ElementRef, Input, OnInit } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';

@Directive({
  selector: '[tooltipRol]',
  providers: [MatTooltip]
})
export class TooltipRolDirective implements OnInit {

  @Input('tooltipRol') rol! : string;

  constructor(private el: ElementRef, private tooltip: MatTooltip) { }

  ngOnInit() {
    let emoji = '';
    switch (this.rol.toLowerCase()){
      case 'paciente':
        emoji = 'Paciente 👤';
        break;
      case 'especialista':
        emoji = 'Especialista 🩺';
        break;
      case 'admin':
        emoji = 'Administrador ⚙';
        break;
      default:
        emoji = '???';
    }

    this.tooltip.message = emoji;
    this.tooltip.showDelay = 200;
    this.tooltip.hideDelay = 200;
    this.tooltip.position = 'above';
    this.tooltip.disabled = false;

    (this.el.nativeElement as HTMLElement).addEventListener('mouseenter', () => {
      this.tooltip.show();
    });
    (this.el.nativeElement as HTMLElement).addEventListener('mouseleave', () => {
      this.tooltip.hide();
    })


  }

}
