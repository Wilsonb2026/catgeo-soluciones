
import { ChangeDetectorRef, Component, OnInit, NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
    NativeScriptCommonModule,
    RouterExtensions
} from '@nativescript/angular';

import { Dialogs, ImageSource, path, knownFolders } from '@nativescript/core';
import { isAvailable, requestPermissions, takePicture } from '@nativescript/camera';
import { shareImage, shareText } from '@nativescript/social-share';

import { GoogleMapsModule } from '@nativescript/google-maps/angular';
import { MapReadyEvent } from '@nativescript/google-maps';
import proj4 from 'proj4';
import { DatabaseService } from '../services/database.service';

@Component({
    selector: 'catastro-detalle-parcela',
    standalone: true,
    imports: [NativeScriptCommonModule, GoogleMapsModule],
    schemas: [NO_ERRORS_SCHEMA],
    templateUrl: './detalle-parcela.component.html'
})
export class DetalleParcelaComponent implements OnInit {

    parcela: any = {};
    foto: ImageSource | null = null;
    tomandoFoto = false;
    ubicacionMapa: { lat: number; lng: number } | null = null;
    cargandoMapa = false;

    constructor(
        private route: ActivatedRoute,
        private routerExtensions: RouterExtensions,
        private changeDetector: ChangeDetectorRef,
        private databaseService: DatabaseService
    ) {}

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.foto = null;
            this.ubicacionMapa = null;
            if (params['parcela']) {
                try {
                    this.parcela = JSON.parse(params['parcela']);
                } catch {
                    this.parcela = {};
                }
            }
        });
    }

    compartirFicha(): void {
        const { clave_catastral, tipo_predio, Tipo_Predio, municipio, departamento } = this.parcela;
        try {
            shareText([
                'Ficha catastral CATGEO',
                'Clave: ' + (clave_catastral || 'Sin registrar'),
                'Tipo: ' + (tipo_predio || Tipo_Predio || 'Sin registrar'),
                'Municipio: ' + (municipio || 'Sin registrar'),
                'Departamento: ' + (departamento || 'Sin registrar')
            ].join('\n'));
        } catch {
            void Dialogs.alert('No se pudo abrir el menú para compartir la ficha.');
        }
    }

    async compartirLogo(): Promise<void> {
        try {
            const logo = await ImageSource.fromFile(
                path.join(knownFolders.currentApp().path, 'images', 'logo_catgeo.png')
            );
            shareImage(logo);
        } catch {
            await Dialogs.alert('No se pudo compartir el logo de CATGEO.');
        }
    }

    async tomarFoto(): Promise<void> {
        if (this.tomandoFoto) return;
        if (!isAvailable()) {
            await Dialogs.alert('La cámara no está disponible en este dispositivo.');
            return;
        }

        this.tomandoFoto = true;
        try {
            await requestPermissions();
        } catch {
            this.tomandoFoto = false;
            this.changeDetector.markForCheck();
            await Dialogs.alert('Concede el permiso de cámara para tomar una foto.');
            return;
        }

        try {
            const captura = await takePicture({ width: 1280, height: 1280, saveToGallery: false });
            if (captura) this.foto = await ImageSource.fromAsset(captura);
        } catch {
            await Dialogs.alert('La captura se canceló o no pudo completarse.');
        } finally {
            this.tomandoFoto = false;
            this.changeDetector.markForCheck();
        }
    }

    compartirFoto(): void {
        if (!this.foto) return;
        try {
            shareImage(this.foto);
        } catch {
            void Dialogs.alert('No se pudo compartir la foto.');
        }
    }

    async mostrarMapa(): Promise<void> {
        const parcela = this.parcela;
        if (this.cargandoMapa || this.ubicacionMapa || parcela.clave_catastral !== '0313-07') return;

        this.cargandoMapa = true;
        try {
            const [vertice] = await this.databaseService.obtenerVerticesParcela(parcela.id);
            if (this.parcela !== parcela) return;
            if (!vertice || Number(vertice.numero_vertice) !== 1) {
                await Dialogs.alert('La parcela no tiene registrado el vértice 1.');
                return;
            }

            const este = Number(vertice.este);
            const norte = Number(vertice.norte);
            if (!Number.isFinite(este) || este < 100000 || este > 900000 ||
                !Number.isFinite(norte) || norte <= 0 || norte > 10000000) {
                await Dialogs.alert('Las coordenadas del vértice 1 no son válidas.');
                return;
            }

            const [lng, lat] = proj4(
                '+proj=utm +zone=16 +datum=WGS84 +units=m +no_defs',
                'EPSG:4326',
                [este, norte]
            );
            this.ubicacionMapa = { lat, lng };
        } catch {
            await Dialogs.alert('No se pudo cargar el vértice 1 de la parcela.');
        } finally {
            this.cargandoMapa = false;
            this.changeDetector.markForCheck();
        }
    }

    agregarMarcador(evento: MapReadyEvent): void {
        if (!this.ubicacionMapa) return;
        evento.map.addMarker({
            position: this.ubicacionMapa,
            title: '0313-07 · Vértice 1'
        });
    }

    volver(): void {
        this.routerExtensions.back();
    }
}
