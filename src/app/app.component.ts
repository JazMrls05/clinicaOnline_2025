import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { trigger, transition, style, animate, query, group } from '@angular/animations';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  animations: [
    trigger('routeAnimations', [
      transition('* <=> slideUp', [
        query(':enter, :leave', style({ position: 'absolute', width: '100%' }), { optional: true }),
        query(':leave', [
          animate('400ms ease-in', style({ transform: 'translateY(-100%)', opacity: 0 })) 
        ], { optional: true }),

        query(':enter', [
          style({ transform: 'translateY(100%)', opacity: 1 }), 
          animate('500ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
        ], { optional: true })
      ]),
      transition('* <=> fade', [
        query(':enter, :leave', style({ position: 'absolute', width: '100%' }), { optional: true }),
        query(':enter', style({ opacity: 0 }), { optional: true }), 
        group([
          query(':leave', animate('300ms ease', style({ opacity: 0 })), { optional: true }),
          query(':enter', animate('300ms ease', style({ opacity: 1 })), { optional: true })
        ])
      ])
      // ...

    ])
  ]
})
export class AppComponent {
  title = 'nuevaClinica';
  prepareRoute(outlet: RouterOutlet) {
    return outlet && outlet.activatedRouteData && outlet.activatedRouteData['animation'];
  }
}
