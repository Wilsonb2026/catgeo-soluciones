
import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';

import {
    NativeScriptCommonModule,
    NativeScriptFormsModule
} from '@nativescript/angular';

import { CatastroRoutingModule } from './catastro-routing.module';
import { CatastroComponent } from './catastro.component';
import { MedicionTerrenosComponent } from './medicion-terrenos.component';
import { registerElement } from '@nativescript/angular';

import { PullToRefresh } from '@nativescript-community/ui-pulltorefresh';

registerElement('PullToRefresh', () => PullToRefresh);
@NgModule({
    imports: [
        NativeScriptCommonModule,
        CatastroRoutingModule,
        MedicionTerrenosComponent,
        NativeScriptFormsModule
    ],
    declarations: [
        CatastroComponent
    ],
    schemas: [NO_ERRORS_SCHEMA]
})
export class CatastroModule { }
