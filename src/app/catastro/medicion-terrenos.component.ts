import { DatabaseService } from '../services/database.service';
import { calcularTerreno } from '../../../shared/topografia';
import { ViewChild, ElementRef } from '@angular/core';
import { TextField, Dialogs } from '@nativescript/core';
import {
    Component,
    NO_ERRORS_SCHEMA,
    ChangeDetectorRef
} from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';

interface Vertice {
    este: number;
    norte: number;
}

function orientacion(a: Vertice, b: Vertice, c: Vertice): number {
    return Math.sign((b.este - a.este) * (c.norte - a.norte)
        - (b.norte - a.norte) * (c.este - a.este));
}

function contiene(a: Vertice, b: Vertice, punto: Vertice): boolean {
    return orientacion(a, b, punto) === 0
        && punto.este >= Math.min(a.este, b.este)
        && punto.este <= Math.max(a.este, b.este)
        && punto.norte >= Math.min(a.norte, b.norte)
        && punto.norte <= Math.max(a.norte, b.norte);
}

function seCruzan(a: Vertice, b: Vertice, c: Vertice, d: Vertice): boolean {
    return (orientacion(a, b, c) * orientacion(a, b, d) < 0
        && orientacion(c, d, a) * orientacion(c, d, b) < 0)
        || contiene(a, b, c) || contiene(a, b, d)
        || contiene(c, d, a) || contiene(c, d, b);
}

@Component({
    selector: 'catastro-medicion-terrenos',
    imports: [NativeScriptCommonModule, NativeScriptFormsModule],
    schemas: [NO_ERRORS_SCHEMA],
    templateUrl: './medicion-terrenos.component.html'
})
export class MedicionTerrenosComponent {
    planoHtml = '';
    nombreColindante = '';
tipoColindante = 'PROPIETARIO';
observacionesColindante = '';

linderosSeleccionados: number[] = [];

colindancias: {
    desde: number;
    hasta: number;
    distancia: number;
    rumbo: string;
    colindante: string;
    tipo: string;
    observaciones: string;
}[] = [];   
    busquedaParcela = '';
parcelasRegistradas: any[] = [];
parcelaSeleccionada: any = null;
    @ViewChild('campoEste') campoEste!: ElementRef<TextField>;
    este = '';
    norte = '';
    vertices: Vertice[] = [];
    mensaje = '';
    resultado: { area: number; perimetro: number } | null = null;
derrotero: {
    desde: number;
    hasta: number;
    distancia: number;
    azimut: number;
    rumbo: string;
}[] = [];
constructor(
    private databaseService: DatabaseService,
    private cdr: ChangeDetectorRef
) {}

ngOnInit(): void {
    this.cargarParcelas();
}

async cargarParcelas(): Promise<void> {
    try {
        this.parcelasRegistradas =
            await this.databaseService.listarParcelasMedicion(
                this.busquedaParcela
            );
    } catch (error) {
        console.error('Error al cargar parcelas:', error);
        this.mensaje = 'No se pudieron cargar las parcelas.';
    }
}
async seleccionarParcela(parcela: any): Promise<void> {

    this.parcelaSeleccionada = parcela;
    this.vertices = [];
    this.este = '';
    this.norte = '';
    this.derrotero = [];
    this.invalidarCalculo();

    try {

        const verticesGuardados =
            await this.databaseService.obtenerVerticesParcela(
                parcela.id
            );
        console.log('ID DE PARCELA:', parcela.id);

console.log(
    'VERTICES RECUPERADOS:',
    JSON.stringify(verticesGuardados)
);
        if (this.parcelaSeleccionada?.id !== parcela.id) {
            return;
        }

        this.vertices = verticesGuardados.map((v: any) => ({
            este: Number(v.este),
            norte: Number(v.norte)
        }));

        if (this.vertices.length >= 3) {
        this.calcular();
}

        this.cdr.detectChanges();

    } catch (error) {

        this.mensaje = 'Error al recuperar los vértices.';
        console.error(error);

    }
}

volverListado(): void {
    this.parcelaSeleccionada = null;
    this.vertices = [];
    this.este = '';
    this.norte = '';
    this.derrotero = [];
    this.invalidarCalculo();
}
async guardarLevantamiento(): Promise<void> {

    if (!this.parcelaSeleccionada) {
        this.mensaje = 'Selecciona una parcela.';
        return;
    }

    this.calcular();

    if (!this.resultado) {
        return;
    }

try {

    const verticesExistentes =
        await this.databaseService.obtenerVerticesParcela(
            this.parcelaSeleccionada.id
        );

    if (verticesExistentes.length > 0) {

        const confirmar = await Dialogs.confirm({
            title: 'CATGEO - Confirmación',
            message: 'Esta parcela ya tiene un levantamiento guardado. ¿Deseas reemplazarlo?',
            okButtonText: 'Reemplazar',
            cancelButtonText: 'Cancelar'
        });

        if (!confirmar) {
            return;
        }
    }

    await this.databaseService.guardarVerticesParcela(
            this.parcelaSeleccionada.id,
            this.vertices
        );

        this.mensaje = '';

        await Dialogs.alert({
            title: 'CATGEO',
            message: 'Levantamiento guardado correctamente.',
            okButtonText: 'Aceptar'
        });

    } catch (error) {

        this.mensaje = 'Error al guardar el levantamiento.';
        console.error(error);

    }
}
    agregarVertice(): void {
        const este = this.leerCoordenada(this.este);
        const norte = this.leerCoordenada(this.norte);

        if (!(este >= 100000 && este <= 900000 && norte >= 0 && norte <= 10000000)) {
            this.mensaje = 'Ingresa valores UTM válidos en metros para Este y Norte.';
            return;
        }

        if (this.vertices.some(vertice => vertice.este === este && vertice.norte === norte)) {
            this.mensaje = 'Este vértice ya está registrado. El contorno se cierra automáticamente.';
            return;
        }

        this.vertices.push({ este, norte });
        this.este = '';
        this.norte = '';
        this.invalidarCalculo();
        setTimeout(() => {
    this.campoEste.nativeElement.focus();
}, 150);
    }

    quitarVertice(indice: number): void {
        this.vertices.splice(indice, 1);
        this.invalidarCalculo();
    }
private formatoGMS(angulo: number): string {
    const total = Math.round(angulo * 3600);
    const grados = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    const segundos = total % 60;

    return `${grados}° ${minutos}' ${segundos}"`;
}

private calcularRumbo(azimut: number): string {

    if (azimut === 0) return 'Norte';
    if (azimut === 90) return 'Este';
    if (azimut === 180) return 'Sur';
    if (azimut === 270) return 'Oeste';

    if (azimut < 90) {
        return 'N ' + this.formatoGMS(azimut) + ' E';
    }

    if (azimut < 180) {
        return 'S ' + this.formatoGMS(180 - azimut) + ' E';
    }

    if (azimut < 270) {
        return 'S ' + this.formatoGMS(azimut - 180) + ' O';
    }

    return 'N ' + this.formatoGMS(360 - azimut) + ' O';
}
agregarColindante(): void {

    const nombre = this.nombreColindante.trim();

    if (!nombre) {
        this.mensaje = 'Ingrese el nombre del colindante.';
        return;
    }

    if (this.linderosSeleccionados.length === 0) {
        this.mensaje = 'Seleccione al menos un lindero.';
        return;
    }

    for (const indice of this.linderosSeleccionados) {

        const lado = this.colindancias[indice];

        if (lado) {
            lado.colindante = nombre;
            lado.tipo = this.tipoColindante;
            lado.observaciones =
                this.observacionesColindante;
        }

    }

    this.nombreColindante = '';
    this.tipoColindante = 'PROPIETARIO';
    this.observacionesColindante = '';
    this.linderosSeleccionados = [];
    this.mensaje = '';

}
seleccionarLindero(indice: number): void {
    if (this.linderosSeleccionados.includes(indice)) {
        this.linderosSeleccionados =
            this.linderosSeleccionados.filter(i => i !== indice);
    } else {
        this.linderosSeleccionados.push(indice);
    }
}

linderoSeleccionado(indice: number): boolean {
    return this.linderosSeleccionados.includes(indice);
}
private generarColindancias(): void {

    this.colindancias = this.derrotero.map(lado => ({

        desde: lado.desde,
        hasta: lado.hasta,
        distancia: lado.distancia,
        rumbo: lado.rumbo,
        colindante: '',
        tipo: 'PROPIETARIO',
        observaciones: ''

    }));

}
private generarPlano(): void {

    if (!this.resultado || this.vertices.length < 3) {
        this.planoHtml = '';
        return;
    }

    const ancho = 340;
    const alto = 380;
    const margen = 55;

    const minX = Math.min(...this.vertices.map(v => v.este));
    const maxX = Math.max(...this.vertices.map(v => v.este));

    const minY = Math.min(...this.vertices.map(v => v.norte));
    const maxY = Math.max(...this.vertices.map(v => v.norte));

    const rangoX = maxX - minX;
    const rangoY = maxY - minY;

    const escala = Math.min(
        (ancho - margen * 2) / rangoX,
        (alto - margen * 2) / rangoY
    );

    const offsetX = (ancho - rangoX * escala) / 2;
    const offsetY = (alto - rangoY * escala) / 2;

    const puntos = this.vertices.map(v => ({
        x: offsetX + (v.este - minX) * escala,
        y: alto - offsetY - (v.norte - minY) * escala
    }));

    const poligono = puntos.map(p =>
        `${p.x},${p.y}`
    ).join(' ');

    let etiquetas = '';

    puntos.forEach((p, i) => {

        etiquetas += `
            <circle cx="${p.x}" cy="${p.y}"
                r="4" fill="#1565C0"/>

            <text x="${p.x + 7}" y="${p.y - 8}"
                font-size="12" font-weight="bold"
                fill="#0D47A1">
                P${i + 1}
            </text>
        `;

    });

    this.planoHtml = `
        <html>
        <head>
            <meta name="viewport"
                content="width=device-width, initial-scale=1">
        </head>

        <body style="margin:0; background:#ffffff;">

            <svg viewBox="0 0 ${ancho} ${alto}"
                width="100%"
                xmlns="http://www.w3.org/2000/svg">

                <polygon points="${poligono}"
                    fill="#d3d3d39c"
                    stroke="#000000"
                    stroke-width="2"

                ${etiquetas}

                <text x="25" y="20"
                    font-size="14"
                    font-weight="bold">N</text>

                <line x1="30" y1="65"
                    x2="30" y2="28"
                    stroke="black"
                    stroke-width="2"/>

                <polygon points="30,25 23,40 37,40"
                    fill="black"/>

            </svg>

        </body>
        </html>
    `;
}

calcular(): void {

    this.invalidarCalculo();

    try {

        const calculo = calcularTerreno(this.vertices);

        this.resultado = {
            area: calculo.area,
            perimetro: calculo.perimetro
        };

        this.derrotero = calculo.derrotero;

        if (this.colindancias.length === 0) {
            this.generarColindancias();
        }

        this.generarPlano();

    } catch (error) {

        this.mensaje = error instanceof Error
            ? error.message
            : 'Error al calcular el terreno.';

    }
}
    private leerCoordenada(valor: string): number {
        const texto = valor.trim();
        return /^\d+(?:[.,]\d+)?$/.test(texto) ? Number(texto.replace(',', '.')) : NaN;
    }

    private invalidarCalculo(): void {
    this.planoHtml = '';
this.derrotero = [];    
        this.resultado = null;
        this.mensaje = '';
    }
}
