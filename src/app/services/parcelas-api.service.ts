
import { Injectable } from '@angular/core';
import { Http } from '@nativescript/core';

@Injectable({
    providedIn: 'root'
})
export class ParcelasApiService {

    private urlApi =
        'https://tingling-backwash-demote.ngrok-free.dev';

    async buscarParcelas(busqueda: string = ''): Promise<any[]> {

        const respuesta = await Http.getJSON<any[]>({
            url: `${this.urlApi}/parcelas?q=${encodeURIComponent(busqueda)}`,
            method: 'GET',
            headers: {
                'ngrok-skip-browser-warning': 'true'
            }
        });

        return respuesta;
    }
}
