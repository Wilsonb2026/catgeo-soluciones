import '@angular/compiler';
import { leerAhora, parcelasReducer } from '../src/app/store/parcelas.store';

describe('Reducer de favoritos de CATGEO', () => {
    const parcela = { id: 1, clave: 'DEMO-001', municipio: 'Comayagua', area: 200 };
    const otraParcela = { id: 2, clave: 'DEMO-002', municipio: 'Comayagua', area: 300 };

    it('inicia con una lista vacía', () => {
        expect(parcelasReducer(undefined, { type: '@init' })).toEqual([]);
    });

    it('agrega una parcela y conserva el estado anterior', () => {
        const estado = [parcela];
        const siguiente = parcelasReducer(estado, leerAhora({ parcela: otraParcela }));

        expect(siguiente).toEqual([parcela, otraParcela]);
        expect(estado).toEqual([parcela]);
        expect(siguiente).not.toBe(estado);
    });

    it('evita duplicados con el mismo ID', () => {
        const estado = [parcela];
        const duplicado = { ...parcela, clave: 'DEMO-003' };

        expect(parcelasReducer(estado, leerAhora({ parcela: duplicado }))).toBe(estado);
    });

    it('conserva el estado para acciones desconocidas', () => {
        const estado = [parcela];
        expect(parcelasReducer(estado, { type: '[Otra pantalla] Cargar' })).toBe(estado);
    });
});
