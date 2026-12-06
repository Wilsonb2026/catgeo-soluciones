
export interface Vertice {
    este: number;
    norte: number;
}

export interface Lindero {
    desde: number;
    hasta: number;
    distancia: number;
    azimut: number;
    rumbo: string;
}

export interface ResultadoTopografico {
    area: number;
    perimetro: number;
    varasCuadradas: number;
    manzanas: number;
    hectareas: number;
    derrotero: Lindero[];
}

export function leerCoordenada(valor: string): number {
    const texto = valor.trim();

    return /^\d+(?:[.,]\d+)?$/.test(texto)
        ? Number(texto.replace(',', '.'))
        : NaN;
}

export function coordenadaValida(
    este: number,
    norte: number
): boolean {
    return Number.isFinite(este)
        && Number.isFinite(norte)
        && este >= 100000
        && este <= 900000
        && norte >= 0
        && norte <= 10000000;
}

function orientacion(
    a: Vertice,
    b: Vertice,
    c: Vertice
): number {
    return Math.sign(
        (b.este - a.este) * (c.norte - a.norte)
        - (b.norte - a.norte) * (c.este - a.este)
    );
}

function contiene(
    a: Vertice,
    b: Vertice,
    punto: Vertice
): boolean {
    return orientacion(a, b, punto) === 0
        && punto.este >= Math.min(a.este, b.este)
        && punto.este <= Math.max(a.este, b.este)
        && punto.norte >= Math.min(a.norte, b.norte)
        && punto.norte <= Math.max(a.norte, b.norte);
}

function seCruzan(
    a: Vertice,
    b: Vertice,
    c: Vertice,
    d: Vertice
): boolean {
    return (
        orientacion(a, b, c) * orientacion(a, b, d) < 0
        && orientacion(c, d, a) * orientacion(c, d, b) < 0
    )
        || contiene(a, b, c)
        || contiene(a, b, d)
        || contiene(c, d, a)
        || contiene(c, d, b);
}

export function formatoGMS(angulo: number): string {
    const total = Math.round(angulo * 3600);
    const grados = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    const segundos = total % 60;

    return `${grados}° ${minutos}' ${segundos}"`;
}

export function calcularRumbo(azimut: number): string {

    azimut = ((azimut % 360) + 360) % 360;

    if (azimut === 0) return 'Norte';
    if (azimut === 90) return 'Este';
    if (azimut === 180) return 'Sur';
    if (azimut === 270) return 'Oeste';

    if (azimut < 90) {
        return 'N ' + formatoGMS(azimut) + ' E';
    }

    if (azimut < 180) {
        return 'S ' + formatoGMS(180 - azimut) + ' E';
    }

    if (azimut < 270) {
        return 'S ' + formatoGMS(azimut - 180) + ' O';
    }

    return 'N ' + formatoGMS(360 - azimut) + ' O';
}

export function calcularTerreno(
    vertices: readonly Vertice[]
): ResultadoTopografico {

    const cantidad = vertices.length;

    if (cantidad < 3) {
        throw new Error('Agrega al menos tres vértices.');
    }

    for (const vertice of vertices) {
        if (!coordenadaValida(vertice.este, vertice.norte)) {
            throw new Error('Existen coordenadas UTM inválidas.');
        }
    }

    const unicos = new Set(
        vertices.map(v => `${v.este},${v.norte}`)
    );

    if (unicos.size !== cantidad) {
        throw new Error('Existen vértices duplicados.');
    }

    const origen = vertices[0];

    let dobleArea = 0;
    let perimetro = 0;

    const derrotero: Lindero[] = [];

    for (let i = 0; i < cantidad; i++) {

        const a = vertices[i];
        const b = vertices[(i + 1) % cantidad];

        const anterior =
            vertices[(i + cantidad - 1) % cantidad];

        if (
            contiene(anterior, a, b)
            || contiene(a, b, anterior)
        ) {
            throw new Error(
                'Hay lados superpuestos. Revisa los vértices.'
            );
        }

        for (let j = i + 2; j < cantidad; j++) {

            if (i === 0 && j === cantidad - 1) {
                continue;
            }

            if (
                seCruzan(
                    a,
                    b,
                    vertices[j],
                    vertices[(j + 1) % cantidad]
                )
            ) {
                throw new Error(
                    'El contorno se cruza o se toca.'
                );
            }
        }

        dobleArea +=
            (a.este - origen.este)
            * (b.norte - origen.norte)
            - (b.este - origen.este)
            * (a.norte - origen.norte);

        const deltaX = b.este - a.este;
        const deltaY = b.norte - a.norte;

        const distancia = Math.hypot(deltaX, deltaY);

        let azimut =
            Math.atan2(deltaX, deltaY) * 180 / Math.PI;

        azimut = (azimut + 360) % 360;

        perimetro += distancia;

        derrotero.push({
            desde: i + 1,
            hasta: ((i + 1) % cantidad) + 1,
            distancia,
            azimut,
            rumbo: calcularRumbo(azimut)
        });
    }

    const area = Math.abs(dobleArea) / 2;

    if (area === 0) {
        throw new Error(
            'Los vértices deben delimitar una superficie.'
        );
    }

    return {
        area,
        perimetro,
        varasCuadradas: area / 0.698896,
        manzanas: area / 6988.96,
        hectareas: area / 10000,
        derrotero
    };
}
