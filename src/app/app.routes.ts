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

export const routes: Routes = [
    {
        path: '',
        component:BienvenidaComponent
    },
    {
        path: 'bienvenida',
        component:BienvenidaComponent
    },
    {
        path:'login',
        component:LoginComponent
    },
    {
        path:'registro',
        component:RegistroComponent
    },
    {
        path:'usuarios',
        component:SeccionUsuariosComponent
    },
    {
        path:'registro-admin',
        component:RegistroAdminComponent
    },
    {
        path:'home',
        component:HomeComponent
    },
    {
        path:'perfil',
        component:MiPerfilComponent
    },    
    {
        path:'solicitar-turno',
        component:SolicitarTurnoComponent
    },
    {
        path:'mis-turnos',
        component:MisTurnosComponent
    },
    {
        path:'pacientes',
        component:SeccionPacientesComponent
    },
    {
        path:'historias',
        component:HistoriaClinicaComponent
    },
];
