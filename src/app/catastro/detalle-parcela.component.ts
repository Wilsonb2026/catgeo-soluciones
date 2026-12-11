
import { Component, OnInit, NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
    NativeScriptCommonModule,
    RouterExtensions
} from '@nativescript/angular';

@Component({
    selector: 'catastro-detalle-parcela',
    standalone: true,
    imports: [NativeScriptCommonModule],
    schemas: [NO_ERRORS_SCHEMA],
    templateUrl: './detalle-parcela.component.html'
})
export class DetalleParcelaComponent implements OnInit {

    parcela: any = {};

    constructor(
        private route: ActivatedRoute,
        private routerExtensions: RouterExtensions
    ) {}

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            if (params['parcela']) {
                try {
                    this.parcela = JSON.parse(params['parcela']);
                } catch {
                    this.parcela = {};
                }
            }
        });
    }

    volver(): void {
        this.routerExtensions.back();
    }
}
