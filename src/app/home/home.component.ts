import { Component, OnInit } from '@angular/core';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { Application } from '@nativescript/core';
import { DatabaseService } from '../services/database.service';

@Component({
    standalone: false,
    selector: 'Home',
    templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {

    constructor(
        private databaseService: DatabaseService
    ) {}

    ngOnInit(): void {
        this.databaseService.inicializarBaseDatos();
    }

    onDrawerButtonTap(): void {
        const sideDrawer = <RadSideDrawer>Application.getRootView();
        sideDrawer.showDrawer();
    }
}
