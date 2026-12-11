
import {
    Component,
    ChangeDetectorRef,
    ElementRef,
    ViewChild
} from '@angular/core';

import { TextField } from '@nativescript/core';
import { ParcelasApiService } from '../services/parcelas-api.service';
import { DatabaseService } from '../services/database.service';

@Component({
    standalone: false,
    selector: 'Search',
    templateUrl: './search.component.html'
})
export class SearchComponent {

    @ViewChild('campoBusqueda')
    campoBusqueda!: ElementRef<TextField>;

    resultados: any[] = [];
    mensaje = '';
    cargando = false;
    actualizandoFavorito = false;

    constructor(
        private api: ParcelasApiService,
        private cdr: ChangeDetectorRef,
        private databaseService: DatabaseService
    ) {}

    async agregarFavorito(parcela: any): Promise<void> {

        if (this.actualizandoFavorito || this.cargando) return;

        this.actualizandoFavorito = true;

        try {
            if (parcela.esFavorito) {
                await this.databaseService.eliminarFavorito(parcela.id);

                this.mensaje = 'Parcela eliminada de favoritos';
            } else {
                await this.databaseService.guardarFavorito(parcela);

                this.mensaje = 'Parcela agregada a favoritos';
            }

            this.resultados = this.resultados.map(p =>
                p.id === parcela.id
                    ? { ...p, esFavorito: !parcela.esFavorito }
                    : p
            );

        } catch (error) {
            this.mensaje = 'Error al actualizar favoritos';
            console.log(error);

        } finally {
            this.actualizandoFavorito = false;
            this.cdr.detectChanges();
        }
    }

    async buscar(): Promise<void> {

        if (this.cargando || this.actualizandoFavorito) return;

        const campo = this.campoBusqueda.nativeElement;
        const texto = campo.android.getText().toString().trim();

        campo.dismissSoftInput();

        this.cargando = true;
        this.mensaje = 'Buscando parcelas...';
        this.cdr.detectChanges();

        try {
            this.resultados = await this.api.buscarParcelas(texto);

            const favoritos =
                await this.databaseService.obtenerFavoritos();

            this.resultados = this.resultados.map(parcela => ({
                ...parcela,
                esFavorito: favoritos.some(
                    f => Number(f.id) === Number(parcela.id)
                )
            }));

            this.mensaje = `Resultados: ${this.resultados.length}`;

        } catch (error) {
            this.resultados = [];
            this.mensaje = 'Error de conexion';
            console.log(error);

        } finally {
            this.cargando = false;
            this.cdr.detectChanges();
        }
    }
}
