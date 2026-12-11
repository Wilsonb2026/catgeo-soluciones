
import { RouterExtensions } from '@nativescript/angular';
import { Component, OnInit } from '@angular/core';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { Application } from '@nativescript/core';
import { Store } from '@ngrx/store';

import { DatabaseService } from '../services/database.service';
import { Parcela } from '../store/parcelas.store';

@Component({
    standalone: false,
    selector: 'Home',
    templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {

    parcelasEnRevision$ = this.store.select(
        'parcelasEnRevision'
    );

    constructor(
        private databaseService: DatabaseService,
        private router: RouterExtensions,
        private store: Store<{ parcelasEnRevision: Parcela[] }>
    ) {}

    ngOnInit(): void {
        this.databaseService.inicializarBaseDatos();
    }

    abrirActividad(): void {
        void this.router.navigate(['/actividad']);
    }

    abrirCatastro(): void {
        void this.router.navigate(['/catastro']);
    }

    onDrawerButtonTap(): void {
        const sideDrawer = <RadSideDrawer>Application.getRootView();
        sideDrawer.showDrawer();
    }
}
