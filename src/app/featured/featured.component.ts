
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Store } from '@ngrx/store';

import { DatabaseService } from '../services/database.service';
import { leerAhora } from '../store/parcelas.store';

@Component({
    standalone: false,
    selector: 'Featured',
    templateUrl: './featured.component.html'
})
export class FeaturedComponent implements OnInit {

    favoritos: any[] = [];
    mensaje = '';

    constructor(
        private databaseService: DatabaseService,
        private cdr: ChangeDetectorRef,
        private store: Store
    ) {}

    ngOnInit(): void {
        this.cargarFavoritos();
    }

    async cargarFavoritos(): Promise<void> {
        try {
            this.favoritos =
                await this.databaseService.obtenerFavoritos();

            this.mensaje =
                'Parcelas favoritas: ' + this.favoritos.length;

        } catch (error) {
            this.mensaje = 'Error al cargar favoritos';
            console.log(error);
        }

        this.cdr.detectChanges();
    }

    leerParcela(parcela: any): void {

        this.store.dispatch(leerAhora({
            parcela: {
                id: Number(parcela.id),
                clave: parcela.clave,
                municipio: parcela.municipio,
                area: Number(parcela.area)
            }
        }));

        this.mensaje = 'Enviada a revision: ' + parcela.clave;

        this.cdr.detectChanges();
    }
}
