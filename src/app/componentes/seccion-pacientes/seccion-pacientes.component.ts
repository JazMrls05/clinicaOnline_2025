import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SupabaseService } from '../../servicios/supabase.service';
import { SpinnerService } from '../../servicios/spinner.service';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';

// @ts-ignore
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

Object.assign(pdfMake, { vfs: (pdfFonts as any).pdfMake?.vfs || (pdfFonts as any).vfs || pdfFonts });

@Component({
  selector: 'app-seccion-pacientes',
  templateUrl: './seccion-pacientes.component.html',
  styleUrl: './seccion-pacientes.component.css',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatSelectModule,
  MatButtonModule, MatTableModule, MatPaginatorModule, MatIconModule, RouterLink]
})
export class SeccionPacientesComponent implements OnInit {

  @Input() paciente: any = null;
  @Input() soloPaciente = false;

  pacientes: any[] = [];
  pacienteSeleccionado: any = null;
  historiasClinicas: any[] = [];

  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {
    if(this.soloPaciente && this.paciente) {
      this.pacienteSeleccionado = this.paciente.id;
      this.historiasClinicas = await this.supabaseService.getHistoriasPorPaciente(this.paciente.uid);
    } else {
      const usuario = await this.supabaseService.getUsuarioActual(); 
      const especialista_uid = usuario?.id; 
      if (!especialista_uid) return;
      this.pacientes = await this.supabaseService.getPacientesAtendidos(especialista_uid);
    }
  }

  async seleccionarPaciente(event: any) {
    const paciente_uid = event.value;
    const usuario = await this.supabaseService.getUsuarioActual();
    const especialista_uid = usuario?.id;

    if (!especialista_uid || !paciente_uid) return;

    // buscar por uid, no por id
    this.pacienteSeleccionado = this.pacientes.find(p => p.uid === paciente_uid);

    const historias = await this.supabaseService.getHistoriasPorPaciente(paciente_uid);
    this.historiasClinicas = historias || [];

    this.dataSource.data = this.historiasClinicas;
    this.dataSource.paginator = this.paginator;
  }

}