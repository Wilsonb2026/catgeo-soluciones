import '@angular/compiler';
import '@nativescript/firebase-messaging';
import { platformNativeScript, runNativeScriptAngularApp } from '@nativescript/angular';
import { Application, isAndroid } from '@nativescript/core';
import { firebase } from '@nativescript/firebase-core';
import { AppModule } from './app/app.module';

async function iniciarNotificaciones(): Promise<void> {
  await firebase().initializeApp();
  const mensajeria = firebase().messaging();

  mensajeria.onMessage((mensaje) => {
    const texto = mensaje.notification?.body
      || mensaje.notification?.title
      || 'Nueva notificación de CATGEO';

    android.widget.Toast.makeText(
      Application.android.context,
      texto,
      android.widget.Toast.LENGTH_LONG
    ).show();
  });

  await mensajeria.requestPermission();
  const token = await mensajeria.getToken();

  if (token) {
    console.log('[CATGEO] Token FCM:', token);
  } else {
    console.warn('[CATGEO] Firebase todavía no devolvió un token.');
  }
}

runNativeScriptAngularApp({
  appModuleBootstrap: async () => {
    const modulo = await platformNativeScript().bootstrapModule(AppModule);

    if (isAndroid) {
      void iniciarNotificaciones().catch((error) => {
        console.error('[CATGEO] Error al iniciar Firebase:', error);
      });
    }

    return modulo;
  },
});