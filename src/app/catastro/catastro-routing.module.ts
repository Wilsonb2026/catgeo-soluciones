
import { NgModule } from '@angular/core';
import { Routes } from '@angular/router';
import { NativeScriptRouterModule } from '@nativescript/angular';

import { CatastroComponent } from './catastro.component';
import { DetalleParcelaComponent } from './detalle-parcela.component';

const routes: Routes = [
    {
        path: 'detalle',
        component: DetalleParcelaComponent
    },
    {
        path: '',
        component: CatastroComponent,
        pathMatch: 'full'
    }
];

@NgModule({
    imports: [NativeScriptRouterModule.forChild(routes)],
    exports: [NativeScriptRouterModule]
})
export class CatastroRoutingModule { }
