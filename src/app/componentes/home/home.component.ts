import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../servicios/supabase.service';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, MatIconModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {

  usuario: any = null;
  constructor(private supabase: SupabaseService, private router: Router){}

  async ngOnInit(){
    const usuarioActual = await this.supabase.getUsuarioActual();
    if(!usuarioActual) return;
    const { data } = await this.supabase.getUsuarioPorUID(usuarioActual.id);
    this.usuario = data;
  }

  salir(){
    this.supabase.cerrarSesion();
    this.irA('/login');
  }
  
  irA(path: string){
    this.router.navigateByUrl(path);
  }
}
