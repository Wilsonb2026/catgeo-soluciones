import { Routes } from '@angular/router';
import { ActividadComponent, DetallePracticaComponent } from './actividad.component';

export const actividadRoutes: Routes = [
    { path: '', component: ActividadComponent },
    { path: ':clave', component: DetallePracticaComponent }
];
