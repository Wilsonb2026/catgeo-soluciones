import { Component, Directive, NO_ERRORS_SCHEMA, inject } from '@angular/core';
import { NG_VALIDATORS } from '@angular/forms';
import type { AbstractControl, ValidationErrors, Validator } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NativeScriptCommonModule, NativeScriptFormsModule, RouterExtensions, registerElement } from '@nativescript/angular';
import { Dialogs, EventData, ItemEventData, Utils, View } from '@nativescript/core';
import { PullToRefresh } from '@nativescript-community/ui-pulltorefresh';

registerElement('PullToRefresh', () => PullToRefresh);

const categorias = ['Pendiente', 'En revisi├│n', 'Verificada'] as const;

interface ParcelaPractica {
    clave: string;
    municipio: string;
    categoria: typeof categorias[number];
}

@Directive({
    selector: '[catgeoBusqueda]',
    standalone: true,
    providers: [{ provide: NG_VALIDATORS, useExisting: BusquedaDirective, multi: true }]
})
export class BusquedaDirective implements Validator {
    validate(control: AbstractControl): ValidationErrors | null {
        const texto = String(control.value ?? '').trim();
        return texto.length === 1 ? { busquedaCorta: true } : null;
    }
}

@Component({
    standalone: true,
    imports: [NativeScriptCommonModule, NativeScriptFormsModule, BusquedaDirective],
    schemas: [NO_ERRORS_SCHEMA],
    templateUrl: './actividad.component.html'
})
export class ActividadComponent {
    private readonly router = inject(RouterExtensions);
    private readonly parcelas: ParcelaPractica[] = [
        { clave: 'DEMO-001', municipio: 'Comayagua', categoria: 'Pendiente' },
        { clave: 'DEMO-002', municipio: 'San Jerónimo', categoria: categorias[1] }
    ];
    consulta = '';
    resultados = [...this.parcelas];
volverAlMenu(): void {
    void this.router.navigate(['/home'], { clearHistory: true });
}
    buscar(texto = this.consulta): void {
        const filtro = texto.trim().toLocaleLowerCase();
        this.resultados = filtro.length === 1 ? [] : this.parcelas.filter(parcela =>
            [parcela.clave, parcela.municipio, parcela.categoria].some(campo =>
                campo.toLocaleLowerCase().includes(filtro)));
    }

    abrirDetalle(evento: ItemEventData): void {
        const parcela = this.resultados[evento.index];
        if (parcela) {
            void this.router.navigate(['/actividad', parcela.clave], {
                queryParams: { municipio: parcela.municipio, categoria: parcela.categoria }
            });
        }
    }

    actualizar(evento: EventData): void {
        const control = evento.object as unknown as PullToRefresh;
        try {
            const municipios = ['Comayagua', 'San Jer├│nimo', 'Ajuterique', 'Lejaman├¡'];
            const municipio = municipios[Math.floor(Math.random() * municipios.length)];
            const clave = 'DEMO-' + String(this.parcelas.length + 1).padStart(3, '0');
            this.parcelas.unshift({ clave, municipio, categoria: 'Pendiente' });
            this.consulta = '';
            this.buscar();
            this.notificar('Parcela de práctica agregada');
        } finally {
            control.refreshing = false;
        }
    }

    async cambiarCategoria(parcela: ParcelaPractica): Promise<void> {
        const seleccion = await Dialogs.action({
            title: 'Estado de ' + parcela.clave,
            cancelButtonText: 'Cancelar',
            actions: [...categorias]
        });
        const categoria = categorias.find(opcion => opcion === seleccion);
        if (categoria) {
            parcela.categoria = categoria;
            this.buscar();
            this.notificar('Estado actualizado');
        }
    }

    async limpiar(evento: EventData): Promise<void> {
        this.consulta = '';
        this.buscar();
        const boton = evento.object as unknown as View;
        await boton.animate({ rotate: 360, duration: 350 });
        boton.rotate = 0;
    }

    private notificar(mensaje: string): void {
        if (__ANDROID__) {
            android.widget.Toast.makeText(
                Utils.android.getApplicationContext(), mensaje, android.widget.Toast.LENGTH_SHORT
            ).show();
        }
    }
}

@Component({
    standalone: true,
    imports: [NativeScriptCommonModule],
    schemas: [NO_ERRORS_SCHEMA],
    template: `
        <ActionBar title="Detalle de parcela"></ActionBar>
        <StackLayout class="p-20">
            <Image src="~/images/logo_catgeo.png" width="100" height="100"></Image>
            <Label [text]="clave" fontSize="24" fontWeight="bold"></Label>
            <Label [text]="municipio" fontSize="18"></Label>
            <Label [text]="categoria"></Label>
        </StackLayout>
    `
})
export class DetallePracticaComponent {
    private readonly ruta = inject(ActivatedRoute);
    readonly clave = this.ruta.snapshot.paramMap.get('clave');
    readonly municipio = this.ruta.snapshot.queryParamMap.get('municipio');
    readonly categoria = this.ruta.snapshot.queryParamMap.get('categoria');
}
