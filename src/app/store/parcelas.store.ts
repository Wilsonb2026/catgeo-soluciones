
import { createAction, createReducer, on, props } from '@ngrx/store';

export interface Parcela {
    id: number;
    clave: string;
    municipio: string;
    area: number;
}

export const leerAhora = createAction(
    '[Favoritos] Leer ahora',
    props<{ parcela: Parcela }>()
);

const estadoInicial: Parcela[] = [];

export const parcelasReducer = createReducer(
    estadoInicial,

    on(leerAhora, (estado, { parcela }) => {

        const existe = estado.some(p => p.id === parcela.id);

        return existe
            ? estado
            : [...estado, parcela];
    })
);
