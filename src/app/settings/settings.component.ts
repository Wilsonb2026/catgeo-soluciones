
import {
    Component,
    ElementRef,
    ViewChild,
    ChangeDetectorRef
} from '@angular/core';

import { ApplicationSettings, TextField } from '@nativescript/core';

@Component({
    standalone: false,
    selector: 'Settings',
    templateUrl: './settings.component.html'
})
export class SettingsComponent {

    @ViewChild('campoUsuario')
    campoUsuario!: ElementRef<TextField>;

    usuario = ApplicationSettings.getString('usuario', '');
    mensaje = '';

    constructor(private cdr: ChangeDetectorRef) {}

    guardarUsuario(): void {

        const nombre = this.campoUsuario.nativeElement
            .android.getText().toString().trim();

        if (!nombre) {
            this.mensaje = 'Ingrese su nombre de usuario';
            this.cdr.detectChanges();
            return;
        }

        ApplicationSettings.setString('usuario', nombre);

        this.usuario = nombre;
        this.mensaje = 'Usuario guardado correctamente';
        this.campoUsuario.nativeElement.dismissSoftInput();

        this.cdr.detectChanges();
    }
}
