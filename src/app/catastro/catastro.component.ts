import { RouterExtensions } from '@nativescript/angular';
import { Component, ChangeDetectorRef } from '@angular/core';
import { Dialogs, isAndroid } from '@nativescript/core';
import { DatabaseService } from '../services/database.service';
@Component({
  selector: 'ns-catastro',
  standalone: false,
  templateUrl: './catastro.component.html'
})
export class CatastroComponent {
    plataformaAndroid = '';

ngOnInit(): void {
    if (isAndroid) {
        this.plataformaAndroid = 'Optimizado para Android';
    }
}

nombrePropietario = '';
documentoPropietario = '';
tipoDocumento = 'IDENTIDAD';
paisEmisor = 'HONDURAS';
telefonoPropietario = '';
rtnPropietario = '';
direccionPropietario = '';
correoPropietario = '';
tipoPropietario = 'NATURAL';

busquedaPropietario = '';
resultadosPropietarios: any[] = [];
async guardarPropietario() {

    try {

        await this.databaseService.guardarPropietario({
            nombre: this.nombrePropietario,
            identidad: this.documentoPropietario,
            tipo_documento: this.tipoDocumento,
            pais_emisor: this.paisEmisor,
            telefono: this.telefonoPropietario,
            rtn: this.rtnPropietario,
            direccion: this.direccionPropietario,
            correo: this.correoPropietario,
            tipo_propietario: this.tipoPropietario
        });

        await Dialogs.alert({
            title: 'Registro exitoso',
            message: 'Propietario registrado correctamente',
            okButtonText: 'Aceptar'
        });

        this.nombrePropietario = '';
        this.documentoPropietario = '';
        this.telefonoPropietario = '';
        this.rtnPropietario = '';
        this.direccionPropietario = '';
        this.correoPropietario = '';
        this.tipoDocumento = 'IDENTIDAD';
        this.paisEmisor = 'HONDURAS';
        this.tipoPropietario = 'NATURAL';

        this.cdr.detectChanges();

    } catch (error: any) {

        await Dialogs.alert({
            title: 'Aviso',
            message: error.message || 'Error al guardar propietario',
            okButtonText: 'Aceptar'
        });
if (error.message === 'El propietario ya está registrado') {

    this.nombrePropietario = '';
    this.documentoPropietario = '';
    this.telefonoPropietario = '';
    this.rtnPropietario = '';
    this.direccionPropietario = '';
    this.correoPropietario = '';
    this.tipoDocumento = 'IDENTIDAD';
    this.paisEmisor = 'HONDURAS';
    this.tipoPropietario = 'NATURAL';

    this.cdr.detectChanges();
}
    }
}
async buscarPropietarioParcela() {

    if (!this.documentoPropietario.trim()) {
        return;
    }

    try {

        const resultados =
            await this.databaseService.buscarPropietarioPorDocumento(
                this.documentoPropietario,
                this.tipoDocumento,
                this.paisEmisor
            );

        if (resultados.length === 1) {

            const p = resultados[0];

            this.propietario = p.nombre || '';
            this.tipoPropietario = p.tipo_propietario || 'NATURAL';
            this.rtnPropietario = p.rtn || '';
            this.telefonoPropietario = p.telefono || '';
            this.direccionPropietario = p.direccion || '';
            this.correoPropietario = p.correo || '';

        } else if (resultados.length === 0) {

            this.propietario = '';
            this.rtnPropietario = '';
            this.telefonoPropietario = '';
            this.direccionPropietario = '';
            this.correoPropietario = '';

            await Dialogs.alert({
                title: 'Nuevo propietario',
                message: 'Propietario no registrado. Complete sus datos.',
                okButtonText: 'Aceptar'
            });

        } else {

            await Dialogs.alert({
                title: 'Aviso',
                message: 'Existen propietarios duplicados. Revise los registros.',
                okButtonText: 'Aceptar'
            });

        }

        this.cdr.detectChanges();

    } catch (error: any) {

        await Dialogs.alert({
            title: 'Error',
            message: error.message || 'Error al buscar propietario',
            okButtonText: 'Aceptar'
        });

    }
}
async buscarPropietarios() {

    try {

        this.resultadosPropietarios =
            await this.databaseService.buscarPropietarios(
                this.busquedaPropietario
            );

        this.cdr.detectChanges();

    } catch (error: any) {

        await Dialogs.alert({
            title: 'Aviso',
            message: error.message || 'Error al consultar propietarios',
            okButtonText: 'Aceptar'
        });

    }
}

constructor(
    private cdr: ChangeDetectorRef,
    private databaseService: DatabaseService,
    private routerExtensions: RouterExtensions
) {}
abrirDetalleParcela(parcela: any): void {
    this.routerExtensions.navigate(
        ['/catastro/detalle'],
        {
            queryParams: {
                parcela: JSON.stringify(parcela)
            }
        }
    );
}
  titulo = 'Sistema de Gestión Catastral';
  moduloSeleccionado = '';
busqueda = '';
resultados: any[] = [];
  claveCatastral = '';
  tipoPredio = '';
  propietario = '';
  departamento = '';
  municipio = '';
  aldea = '';
  area = '';
  unidad = '';
  coordenadas = '';
  coordX = '';
  coordY = '';

  opciones = [
    'Registro de parcelas',
    'Propietarios',
    'Medición de terrenos',
    'Consulta catastral'
  ];
    parcelaCambioId: number | null = null;
    claveActual = '';
    propietarioActual = '';

    nuevoPropietario = '';
    nuevaIdentidad = '';
    nuevoTelefono = '';
    documentoTraspaso = '';
    motivoTraspaso = '';
    responsableCambio = '';
    nuevaClaveCatastral = '';
    documentoCambioClave = '';
    motivoCambioClave = '';
    responsableCambioClave = '';
    historialCatastral: any[] = [];
    async abrirHistorialCatastral(parcela: any) {

    this.claveActual = parcela.clave_catastral;
    this.propietarioActual = parcela.propietario || '';
    this.historialCatastral = [];

    try {

        this.historialCatastral =
            await this.databaseService.obtenerHistorialCatastral(parcela.id);

        this.moduloSeleccionado = 'Historial catastral';

        this.cdr.detectChanges();

    } catch (error) {

        await Dialogs.alert({
            title: 'Error',
            message: String(error),
            okButtonText: 'Aceptar'
        });

    }
}
    abrirCambioClave(parcela: any) {

    this.parcelaCambioId = parcela.id;
    this.claveActual = parcela.clave_catastral;
    this.propietarioActual = parcela.propietario || '';

    this.nuevaClaveCatastral = '';
    this.documentoCambioClave = '';
    this.motivoCambioClave = '';
    this.responsableCambioClave = '';

    this.moduloSeleccionado = 'Cambio de clave catastral';

    this.cdr.detectChanges();
}
async confirmarCambioClave() {

    if (this.parcelaCambioId === null ||
        !this.nuevaClaveCatastral.trim() ||
        !this.documentoCambioClave.trim() ||
        !this.motivoCambioClave.trim() ||
        !this.responsableCambioClave.trim()) {

        await Dialogs.alert({
            title: 'Datos incompletos',
            message: 'Complete todos los campos obligatorios.',
            okButtonText: 'Aceptar'
        });

        return;
    }

    const confirmado = await Dialogs.confirm({
        title: 'Cambio de clave catastral',
        message: '¿Confirma cambiar la clave ' +
            this.claveActual + ' por ' +
            this.nuevaClaveCatastral + '?',
        okButtonText: 'Confirmar',
        cancelButtonText: 'Cancelar'
    });

    if (!confirmado) {
        return;
    }

    try {

        await this.databaseService.cambiarClaveCatastral({
            parcelaId: this.parcelaCambioId,
            nuevaClave: this.nuevaClaveCatastral.trim(),
            documento: this.documentoCambioClave,
            motivo: this.motivoCambioClave,
            responsable: this.responsableCambioClave
        });

        this.parcelaCambioId = null;

        await Dialogs.alert({
            title: 'Cambio exitoso',
            message: 'Clave catastral actualizada correctamente.',
            okButtonText: 'Aceptar'
        });

        this.resultados = [];
        this.busqueda = this.nuevaClaveCatastral.trim();
        this.moduloSeleccionado = 'Consulta catastral';

        await this.buscarParcelas();

        this.cdr.detectChanges();

    } catch (error) {

        await Dialogs.alert({
            title: 'Error',
            message: String(error),
            okButtonText: 'Aceptar'
        });
    }
}
  abrirCambioPropietario(parcela: any) {

    this.parcelaCambioId = parcela.id;
    this.claveActual = parcela.clave_catastral;
    this.propietarioActual = parcela.propietario || '';

    this.nuevoPropietario = '';
    this.nuevaIdentidad = '';
    this.nuevoTelefono = '';
    this.documentoTraspaso = '';
    this.motivoTraspaso = '';
    this.responsableCambio = '';

    this.moduloSeleccionado = 'Cambio de propietario';

    this.cdr.detectChanges();
}
async confirmarCambioPropietario() {

    if (this.parcelaCambioId === null ||
        !this.nuevoPropietario.trim() ||
        !this.nuevaIdentidad.trim() ||
        !this.documentoTraspaso.trim() ||
        !this.motivoTraspaso.trim() ||
        !this.responsableCambio.trim()) {

        await Dialogs.alert({
            title: 'Datos incompletos',
            message: 'Complete los datos obligatorios.',
            okButtonText: 'Aceptar'
        });

        return;
    }

    const confirmado = await Dialogs.confirm({
        title: 'Cambio de propietario',
        message: '¿Confirma el cambio de propietario de ' +
            this.propietarioActual + ' a ' +
            this.nuevoPropietario + '?',
        okButtonText: 'Confirmar',
        cancelButtonText: 'Cancelar'
    });

    if (!confirmado) {
        return;
    }

    try {

        await this.databaseService.cambiarPropietario({
            parcelaId: this.parcelaCambioId,
            nombre: this.nuevoPropietario,
            identidad: this.nuevaIdentidad,
            telefono: this.nuevoTelefono,
            documento: this.documentoTraspaso,
            motivo: this.motivoTraspaso,
            responsable: this.responsableCambio
        });

        this.parcelaCambioId = null;

        await Dialogs.alert({
            title: 'Cambio exitoso',
            message: 'Propietario actualizado correctamente.',
            okButtonText: 'Aceptar'
        });

        this.resultados = [];
        this.busqueda = this.claveActual;
        this.moduloSeleccionado = 'Consulta catastral';

        await this.buscarParcelas();

        this.cdr.detectChanges();

    } catch (error) {

        await Dialogs.alert({
            title: 'Error',
            message: String(error),
            okButtonText: 'Aceptar'
        });
    }
}
    abrirModulo(modulo: string) {

    this.limpiarFormulario();

    this.parcelaEditandoId = null;

    this.nombrePropietario = '';
    this.documentoPropietario = '';
    this.rtnPropietario = '';
    this.telefonoPropietario = '';
    this.direccionPropietario = '';
    this.correoPropietario = '';

    this.tipoDocumento = 'IDENTIDAD';
    this.paisEmisor = 'HONDURAS';
    this.tipoPropietario = 'NATURAL';

    this.coordX = '';
    this.coordY = '';

    this.busquedaPropietario = '';
    this.resultadosPropietarios = [];

    this.busqueda = '';
    this.resultados = [];

    this.moduloSeleccionado = modulo;

    this.cdr.detectChanges();

    console.log('Abriendo: ' + modulo);
}

  async guardarParcela() {

    if (!this.claveCatastral || !this.propietario) {
      await Dialogs.alert({
        title: 'Datos incompletos',
        message: 'Ingrese la clave catastral y el propietario.',
        okButtonText: 'Aceptar'
      });
      return;
    }

const parcela = {
    claveCatastral: this.claveCatastral,
    tipoPredio: this.tipoPredio,
    propietario: this.propietario,
    identidad: this.documentoPropietario,
    tipo_documento: this.tipoDocumento,
    pais_emisor: this.paisEmisor,
    tipo_propietario: this.tipoPropietario,
    rtn: this.rtnPropietario,
    telefono: this.telefonoPropietario,
    direccion: this.direccionPropietario,
    correo: this.correoPropietario,
    departamento: this.departamento,
    municipio: this.municipio,
    aldea: this.aldea,
    area: this.area,
    unidad: this.unidad,
    coordenadas: this.coordenadas,
    coordX: this.coordX,
    coordY: this.coordY
};

    try {
    if (this.parcelaEditandoId !== null) {

  await this.databaseService.actualizarParcela({
    ...parcela,
    id: this.parcelaEditandoId
  });

  await Dialogs.alert({
    title: 'Actualización exitosa',
    message: 'Parcela actualizada correctamente.',
    okButtonText: 'Aceptar'
  });

} else {

  await this.databaseService.guardarParcela(parcela);

  await Dialogs.alert({
    title: 'Registro exitoso',
    message: 'Parcela guardada correctamente en CATGEO.',
    okButtonText: 'Aceptar'
  });

}

this.parcelaEditandoId = null;

    this.limpiarFormulario();

} catch (error) {
    console.log('Error al guardar:', error);

    await Dialogs.alert({
        title: 'Error',
        message: String(error).includes('La clave catastral ya existe')
    ? 'Esta clave catastral ya está registrada.'
    : 'No se pudo guardar la parcela.',
        okButtonText: 'Aceptar'
    });
}
  }
async consultarParcelas() {
    try {
        this.resultados = await this.databaseService
            .buscarParcelas(this.busqueda);

        this.cdr.detectChanges();

        if (this.resultados.length === 0) {
            await Dialogs.alert({
                title: 'Consulta catastral',
                message: 'No se encontraron parcelas.',
                okButtonText: 'Aceptar'
            });
        }

    } catch (error) {
        console.log('Error en consulta:', error);

        await Dialogs.alert({
            title: 'Error',
            message: 'No se pudo realizar la consulta.',
            okButtonText: 'Aceptar'
        });
    }
}
async actualizarListado(args: any): Promise<void> {
    console.log('GESTO REFRESH DETECTADO');
    
    const pullRefresh = args.object;

    try {
        await this.buscarParcelas();
        console.log('Listado actualizado correctamente');
    } catch (error) {
        console.error('Error al actualizar:', error);
    } finally {
        pullRefresh.refreshing = false;
    }
}
async buscarParcelas() {
    try {
        this.resultados = await this.databaseService.buscarParcelas(
            this.busqueda
        );

        this.cdr.detectChanges();

    } catch (error) {
        console.log('Error en consulta:', error);

        await Dialogs.alert({
            title: 'Error',
            message: 'No se pudo realizar la consulta.',
            okButtonText: 'Aceptar'
        });
    }
}
parcelaEditandoId: number | null = null;

editarParcela(parcela: any) {
  this.parcelaEditandoId = parcela.id;

  this.claveCatastral = parcela.clave_catastral;
  this.tipoPredio = parcela.tipo_predio ?? parcela.Tipo_Predio ?? '';
  this.propietario = parcela.propietario;
  this.departamento = parcela.departamento;
  this.municipio = parcela.municipio;
  this.aldea = parcela.aldea;
  this.area = String(parcela.area);
  this.unidad = parcela.unidad;
  this.coordenadas = parcela.coordenadas;

  this.moduloSeleccionado = 'Registro de parcelas';

  this.cdr.detectChanges();
}
limpiarFormulario() {

    this.claveCatastral = '';
    this.tipoPredio = '';
    this.parcelaEditandoId = null;

    // Datos del propietario
    this.propietario = '';
    this.nombrePropietario = '';
    this.documentoPropietario = '';
    this.tipoDocumento = 'IDENTIDAD';
    this.paisEmisor = 'HONDURAS';
    this.tipoPropietario = 'NATURAL';
    this.rtnPropietario = '';
    this.telefonoPropietario = '';
    this.direccionPropietario = '';
    this.correoPropietario = '';

    // Datos del predio
    this.departamento = '';
    this.municipio = '';
    this.aldea = '';
    this.area = '';
    this.unidad = '';
    this.coordenadas = '';

    // Coordenadas UTM
    this.coordX = '';
    this.coordY = '';

    this.cdr.detectChanges();
}
}