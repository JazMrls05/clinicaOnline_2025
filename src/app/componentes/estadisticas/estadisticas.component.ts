import { Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { SupabaseService } from '../../servicios/supabase.service';

import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective, NgChartsModule } from 'ng2-charts';

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { MatButton } from "@angular/material/button";
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import {MatDatepickerModule} from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [MatButton, NgChartsModule, CommonModule, RouterLink, MatIconModule,MatFormFieldModule,
    FormsModule, MatDatepickerModule,MatInputModule,MatPaginatorModule, MatTableModule],
  templateUrl: './estadisticas.component.html',
  styleUrl: './estadisticas.component.css'
})
export class EstadisticasComponent implements OnInit{

  fechaDesde: Date | null = null;
  fechaHasta: Date | null = null;
  rangoFechas: { start: Date | null; end: Date | null } = { start: null, end: null };

  @ViewChildren(BaseChartDirective) charts!: QueryList<BaseChartDirective>;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = ['usuario', 'fecha'];
  logueos = new MatTableDataSource<any>([]);
  
  chartEspecialidad: ChartConfiguration<'bar'> = {
    type: 'bar', 
    data: { labels: [], datasets: [{ label: 'Turnos', data: [], backgroundColor: '#0c6860ff' }] },
    options: { responsive: true, plugins: { title: { display: true, text: 'Turnos por Especialidad',color: '#444',
      font: {
        size: 18,
        weight: '600'
      } },
    legend: {labels: {color: '#333',font: {
    size: 14,family: 'Roboto',weight: 'bold'},},
    position: 'bottom'
    } } }
  };

  chartPorDia: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Turnos', data: [], backgroundColor: '#182e77ff' }] },
    options: { responsive: true, plugins: { title: { display: true, text: 'Turnos por Día', color: '#444',
      font: {
        size: 18,
        weight: '600'
      } },
    legend: {labels: {color: '#333',font: {
    size: 14,family: 'Roboto',weight: 'bold'},},
    position: 'bottom'
    } } }
  }

  chartSolicitadosPorMedico: ChartConfiguration<'pie'> = {
    type: 'pie',
    data: { labels: [], datasets: [{ label: 'Solicitados', data: [], backgroundColor: ['#f9c74f','#89640eff','#5a4719ff'] }] },
    options: { responsive: true, plugins: { title: { display: true, text: 'Turnos Solicitados por Médico',color: '#444',
      font: {
        size: 18,
        weight: '600'
      } },
    legend: {labels: {color: '#333',font: {
    size: 14,family: 'Roboto',weight: 'bold'},},
    position: 'bottom'
    } } }
  };

  chartFinalizadosPorMedico: ChartConfiguration<'pie'> = {
    type: 'pie',
    data: { labels: [], datasets: [{ label: 'Finalizados', data: [], backgroundColor: ['#ed787aff','#f94144','#7a0305ff'] }] },
    options: { responsive: true, plugins: { title: { display: true, text: 'Turnos Finalizados por Médico', color: '#444',
      font: {
        size: 18,
        weight: '600'
      } }, 
    legend: {labels: {color: '#333',font: {
    size: 14,family: 'Roboto',weight: 'bold'},},
    position: 'bottom'
    } } }
  };

  logIngresos: any[] = [];

  constructor(private supabase: SupabaseService){}

  ngAfterViewInit() {
  this.logueos.paginator = this.paginator;
}


  async ngOnInit() {

    const turnos = await this.supabase.obtenerTurnosClinica();
    this.armarGraficoEspecialidad(turnos);
    this.armarGraficoPorDia(turnos);
    this.armarGraficoSolicitados(turnos);
    this.armarGraficoFinalizados(turnos);
    console.log(turnos);

    const logs = await this.supabase.obtenerLogingresos();
    this.logueos.data = logs;
    this.logIngresos = await this.supabase.obtenerLogingresos();
    setTimeout(() => {
    this.charts.forEach(chart => chart.update());
  });
  }

  armarGraficoEspecialidad(turnos:any[]){
    const conteo: Record<string, number> = {};
    for(const t of turnos){
      conteo[t.especialidad] = (conteo[t.especialidad] || 0) + 1;
    }
    this.chartEspecialidad.data.labels = Object.keys(conteo);
    this.chartEspecialidad.data.datasets[0].data = Object.values(conteo);
  }

  armarGraficoPorDia(turnos: any[]) {
    const conteo: Record<string, number> = {};
    for (const t of turnos) {
      const partes = t.fecha.split(' ');
      const fechaNormalizada = partes.length === 2 ? partes[1] : t.fecha;
      conteo[fechaNormalizada] = (conteo[fechaNormalizada] || 0) + 1;
    }
    this.chartPorDia.data.labels = Object.keys(conteo);
    this.chartPorDia.data.datasets[0].data = Object.values(conteo);

  }

  armarGraficoSolicitados(turnos: any[]){
    const conteo: Record<string,number> = {};
    for (const t of turnos){
      if (this.estaEnRango(t.fecha)){
        conteo[t.especialista_nombre] = (conteo[t.especialista_nombre] || 0 ) + 1;
      }
    }
    this.chartSolicitadosPorMedico.data = {
      labels: Object.keys(conteo),
      datasets: [{
        label: 'Solicitados',
        data: Object.values(conteo),
        backgroundColor: ['#f9c74f','#89640eff','#5a4719ff']
      }]
    };
    this.charts.forEach(chart => chart.update());
  }

  armarGraficoFinalizados(turnos: any[]) {
    const filtrados = turnos.filter(t => t.estado === 'Realizado');
    const conteo: Record<string, number> = {};
    for (const t of filtrados) {
      if (this.estaEnRango(t.fecha)){
        conteo[t.especialista_nombre] = (conteo[t.especialista_nombre] || 0) + 1;
      }
      
    }
    this.chartFinalizadosPorMedico.data = {
      labels: Object.keys(conteo),
      datasets: [{
        label: 'Finalizados',
        data: Object.values(conteo),
        backgroundColor: ['#ed787aff','#f94144','#7a0305ff']
      }]
    };
    this.charts.forEach(chart => chart.update());
  }

exportarExcelDesdeChart(chartData: ChartData<any>, nombre: string) {
  const labels = chartData.labels || [];
  const datos = chartData.datasets[0].data || [];

  let columnaLabel = 'Etiqueta';
  switch(nombre) {
    case 'turnos-especialidad':
      columnaLabel = 'Especialidad';
      break;
    case 'turnos-por-dia':
      columnaLabel = 'Día';
      break;
    case 'turnos-solicitados':
    case 'turnos-finalizados':
      columnaLabel = 'Médico';
      break;
  }

  const tabla = labels.map((label, i) => ({
    [columnaLabel]: label,
    Cantidad: datos[i]
  }));

  this.exportarExcel(tabla, nombre);
}

  exportarExcel(datos:any[], nombre: string){
    const datosConvertidos = datos.map(item => {
    const nuevo = { ...item };
    if (nuevo.fecha) {
      nuevo.fecha = new Date(nuevo.fecha);
    }
    return nuevo;
  });
    const hoja = XLSX.utils.json_to_sheet(datosConvertidos);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, 'Informe');
    const buffer = XLSX. write(libro, {bookType: 'xlsx', type: 'array'});
    const blob = new Blob([buffer], {type: 'application/octet-stream'});
    saveAs(blob, `${nombre}.xlsx`);
  }

  filtrarPorRango() {
    this.rangoFechas = { start: this.fechaDesde, end: this.fechaHasta };
    this.supabase.obtenerTurnosClinica().then(turnos => {
      this.armarGraficoSolicitados(turnos);
      this.armarGraficoFinalizados(turnos);
      this.charts.forEach(chart => chart.update());
    });
  }

  estaEnRango(fechaStr: string): boolean {
    if (!this.rangoFechas.start || !this.rangoFechas.end) return true;

    const partes = fechaStr.split(' ');
    const fechaLimpia = partes.length === 2 ? partes[1] : fechaStr;
    const [dia, mes, anio] = fechaLimpia.split('/').map(Number);
    const fechaTurno = new Date(anio, mes - 1, dia);

    return (
      fechaTurno >= this.rangoFechas.start &&
      fechaTurno <= this.rangoFechas.end
    );
  }

  limpiarFiltro() {
    this.fechaDesde = null;
    this.fechaHasta = null;
    this.rangoFechas = { start: null, end: null };

    this.supabase.obtenerTurnosClinica().then(turnos => {
      this.armarGraficoSolicitados(turnos);
      this.armarGraficoFinalizados(turnos);
      this.charts.forEach(chart => chart.update());
    });
  }



}
