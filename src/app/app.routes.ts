import { Routes } from '@angular/router';
import { BienvenidaComponent } from './componentes/bienvenida/bienvenida.component';
import { LoginComponent } from './componentes/login/login.component';
import { RegistroComponent } from './componentes/registro/registro.component';
import { SeccionUsuariosComponent } from './componentes/seccion-usuarios/seccion-usuarios.component';
import { HomeComponent } from './componentes/home/home.component';
import { RegistroAdminComponent } from './componentes/registro-admin/registro-admin.component';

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
    }
];
