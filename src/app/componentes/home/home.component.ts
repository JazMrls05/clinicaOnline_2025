import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../servicios/supabase.service';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SpinnerService } from '../../servicios/spinner.service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-home',
  standalone:true,
  imports: [CommonModule, RouterLink, MatIconModule,SpinnerComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {

  usuario: any = null;
  constructor(private supabase: SupabaseService, private router: Router, private spinner: SpinnerService){}

  async ngOnInit(){
    this.spinner.mostrar();
    const usuarioActual = await this.supabase.getUsuarioActual();
    if(!usuarioActual) return;
    const { data } = await this.supabase.getUsuarioPorUID(usuarioActual.id);
    this.usuario = data;
    this.spinner.ocultar();
  }

  salir(){
    this.supabase.cerrarSesion();
    this.irA('/login');
  }
  
  irA(path: string){
    this.router.navigateByUrl(path);
  }
}
