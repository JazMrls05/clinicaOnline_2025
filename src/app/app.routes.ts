import { Routes } from '@angular/router';
import { BienvenidaComponent } from './componentes/bienvenida/bienvenida.component';
import { LoginComponent } from './componentes/login/login.component';
import { RegistroComponent } from './componentes/registro/registro.component';
import { SeccionUsuariosComponent } from './componentes/seccion-usuarios/seccion-usuarios.component';
import { HomeComponent } from './componentes/home/home.component';
import { RegistroAdminComponent } from './componentes/registro-admin/registro-admin.component';
import { MiPerfilComponent } from './componentes/mi-perfil/mi-perfil.component';
import { SolicitarTurnoComponent } from './componentes/solicitar-turno/solicitar-turno.component';
import { MisTurnosComponent } from './componentes/mis-turnos/mis-turnos.component';
import { SeccionPacientesComponent } from './componentes/seccion-pacientes/seccion-pacientes.component';
import { HistoriaClinicaComponent } from './componentes/historia-clinica/historia-clinica.component';
import { EstadisticasComponent } from './componentes/estadisticas/estadisticas.component';

export const routes: Routes = [
    {
        path: '',
        component:BienvenidaComponent, 
        data: { animation: 'fade' }
    },
    {
        path: 'bienvenida',
        component:BienvenidaComponent, 
        data: { animation: 'fade' }
    },
    {
        path:'login',
        component:LoginComponent, 
        data: { animation: 'slideUp' }
    },
    {
        path:'registro',
        component:RegistroComponent
    },
    {
        path:'usuarios',
        component:SeccionUsuariosComponent,
        data: { animation: 'fade' }
    },
    {
        path:'registro-admin',
        component:RegistroAdminComponent, 
        data: { animation: 'fade' }
    },
    {
        path:'home',
        component:HomeComponent, 
        data: { animation: 'slideUp' }
    },
    {
        path:'perfil',
        component:MiPerfilComponent, 
        data: { animation: 'fade' }
    },    
    {
        path:'solicitar-turno',
        component:SolicitarTurnoComponent,
        data: { animation: 'fade' }
    },
    {
        path:'mis-turnos',
        component:MisTurnosComponent,
        data: { animation: 'fade' }
    },
    {
        path:'pacientes',
        component:SeccionPacientesComponent, 
        data: { animation: 'fade' }
    },
    {
        path:'historias',
        component:HistoriaClinicaComponent, 
        data: { animation: 'fade' }
    },
    {
        path:'estadisticas',
        component:EstadisticasComponent,
        data: { animation: 'fade' }
    },
];
