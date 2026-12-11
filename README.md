

\# CATGEO SOLUCIONES

\## Sistema de Gestión Catastral y Topográfica

CATGEO SOLUCIONES es una aplicación desarrollada para facilitar
la administración de información catastral, el registro de
propietarios, la gestión de parcelas y la realización de cálculos
topográficos.
El proyecto integra una aplicación móvil desarrollada con
NativeScript y Angular, y una aplicación web desarrollada con
Angular, utilizando un motor de cálculo topográfico compartido.

\## 1. Objetivos del proyecto
\- Facilitar la gestión de información catastral.
\- Administrar parcelas y propietarios.
\- Realizar cálculos de áreas y perímetros de terrenos.
\- Generar derroteros y representaciones gráficas.
\- Integrar tecnologías móviles y web.
\- Reutilizar código entre ambas plataformas.
\- Aplicar los conocimientos adquiridos durante el curso.



\## 2. Funcionalidades de la aplicación Android
\- Registro de parcelas.
\- Registro de propietarios.
\- Consulta de información catastral.
\- Edición de parcelas.
\- Validación de claves catastrales duplicadas.
\- Cambio de propietario.
\- Cambio de clave catastral.
\- Historial de modificaciones catastrales.
\- Registro de coordenadas UTM.
\- Almacenamiento local mediante SQLite.
\- Medición de terrenos.
\- Registro de vértices topográficos.
\- Cálculo de áreas y perímetros.
\- Conversión de unidades de superficie.
\- Cálculo de distancias, azimuts y rumbos.
\- Generación de croquis topográficos.

\## 3. Funcionalidades de la aplicación web
\- Interfaz gráfica personalizada de CATGEO SOLUCIONES.
\- Menú de navegación por módulos.
\- Registro temporal de vértices mediante coordenadas UTM.
\- Validación de coordenadas.
\- Cálculo de áreas y perímetros.
\- Conversión a metros cuadrados, varas cuadradas,
&#x20; manzanas y hectáreas.
\- Generación de derroteros topográficos.
\- Representación gráfica del terreno mediante SVG.
\- Utilización del motor topográfico compartido.



Los módulos administrativos de la versión web se encuentran

pendientes de integración con una base de datos.

\## 4. Tecnologías utilizadas
\- NativeScript 9.
\- Angular 22.
\- TypeScript.
\- HTML.
\- CSS y SCSS.
\- SQLite.
\- Node.js.
\- NPM.
\- Android Studio.
\- Visual Studio Code.
\- SVG.
\- Git y GitHub.



\## 5. Estructura del proyecto
&#x20;   gestion-catastro/
&#x20;   |
&#x20;   |-- App\_Resources/
&#x20;   |   |-- Android/
&#x20;   |   |-- iOS/
&#x20;   |
&#x20;   |-- shared/
&#x20;   |   |-- topografia.ts
&#x20;   |
&#x20;   |-- src/
&#x20;   |   |-- app/
&#x20;   |   |   |-- catastro/
&#x20;   |   |   |-- services/
&#x20;   |   |   |-- home/
&#x20;   |   |   |-- browse/
&#x20;   |   |   |-- search/
&#x20;   |   |   |-- featured/
&#x20;   |   |   |-- settings/
&#x20;   |   |
&#x20;   |   |-- images/
&#x20;   |   |-- app.android.scss
&#x20;   |   |-- app.ios.scss
&#x20;   |   |-- main.ts
&#x20;   |
&#x20;   |-- web/
&#x20;   |   |-- public/
&#x20;   |   |-- src/
&#x20;   |   |-- angular.json
&#x20;   |   |-- package.json
&#x20;   |
&#x20;   |-- .gitignore
&#x20;   |-- package.json
&#x20;   |-- nativescript.config.ts
&#x20;   |-- README.md



\## 6. Cumplimiento de los requisitos académicos

\### Requisito 1. Template NativeScript Side Drawer

El proyecto está basado en el template oficial:

https://github.com/NativeScript/template-drawer-navigation-ng


Se conserva la estructura de navegación modularizada
mediante el menú lateral Side Drawer.
\### Requisito 2. Creación de componentes
Se incorporaron dos componentes nuevos:

\- CatastroComponent.
\- MedicionTerrenosComponent.
\### Requisito 3. Nuevo módulo de funcionalidad


Se creó el módulo CatastroModule para administrar las
funcionalidades relacionadas con la gestión catastral.


Archivo:
src/app/catastro/catastro.module.ts
\### Requisito 4. Submódulo de enrutamiento

Se creó CatastroRoutingModule para gestionar el
enrutamiento del módulo de catastro.

Archivo:


src/app/catastro/catastro-routing.module.ts
\### Requisito 5. Integración con Side Drawer
El módulo de catastro se encuentra integrado al menú
lateral de navegación de la aplicación NativeScript.



Archivos:
\- src/app/app.component.html
\- src/app/app-routing.module.ts
\### Requisito 6. Servicio Angular
Se creó DatabaseService, utilizando inyección de
dependencias a nivel global mediante providedIn: root.



Este servicio administra las operaciones de almacenamiento
y consulta de información mediante SQLite.

Archivo:
src/app/services/database.service.ts
\### Requisito 7. Implementación de ngFor

Se utiliza la directiva ngFor para representar
dinámicamente:
\- Parcelas registradas.
\- Propietarios.
\- Vértices topográficos.
\- Derroteros.
\- Historial catastral.


\### Requisito 8. Estilos diferenciados por plataforma

Se implementaron archivos SCSS específicos para Android
e iOS, personalizando los estilos de títulos y botones
mediante selectores compartidos.



Archivos:
\- src/app.android.scss
\- src/app.ios.scss



\### Requisito 9. Personalización de iconos

Se incorporó el logotipo de CATGEO SOLUCIONES dentro
de los recursos gráficos de Android y se personalizó
el recurso del icono adaptativo de la aplicación.

Ubicación:
App\_Resources/Android/src/main/res/
\### Requisito 10. Código exclusivo para Android



Se utiliza la propiedad isAndroid de NativeScript para
asignar un valor a una variable exclusivamente cuando
la aplicación se ejecuta en Android.



La aplicación muestra el mensaje:
Optimizado para Android

Archivo:
src/app/catastro/catastro.component.ts
\## 7. Coexistencia de las plataformas móvil y web

El proyecto contiene dos aplicaciones dentro del mismo
repositorio:
\- Aplicación móvil NativeScript Angular.
\- Aplicación web Angular.

Ambas utilizan un motor de cálculo topográfico compartido,
ubicado en:
shared/topografia.ts

Este archivo contiene las funciones utilizadas para:
\- Validación de coordenadas.
\- Validación de polígonos.
\- Cálculo de áreas.
\- Cálculo de perímetros.
\- Cálculo de distancias.
\- Cálculo de azimuts.
\- Cálculo de rumbos.
\- Conversión de unidades de superficie.

La reutilización del código permite mantener una lógica
topográfica común para ambas plataformas.
\## 8. Requisitos de instalación
\- Node.js 22.22.3 o una versión compatible.
\- NPM.
\- NativeScript CLI.
\- Android Studio.
\- Android SDK.
\- Emulador Android o dispositivo físico.
\- Git.
\## 9. Ejecución de la aplicación Android

Desde la carpeta principal del proyecto:
&#x20;   npm install

Instalar NativeScript CLI si no está disponible:
&#x20;   npm install -g nativescript

Verificar el entorno:
&#x20;   ns doctor android

Ejecutar la aplicación:
&#x20;   ns run android

\## 10. Ejecución de la aplicación web

Desde la carpeta principal del proyecto:
&#x20;   cd web

Instalar las dependencias:
&#x20;   npm ci --legacy-peer-deps

Ejecutar el servidor de desarrollo:
&#x20;   npx ng serve --open

La aplicación estará disponible en:
http://localhost:4200
\## 11. Seguridad y privacidad

Las bases de datos locales y los archivos de respaldo
se excluyen del repositorio mediante el archivo .gitignore.

El proyecto no requiere publicar información personal
de propietarios ni registros catastrales reales.

La aplicación móvil crea su estructura de almacenamiento
local mediante el servicio de base de datos.
\## 12. Estado actual del proyecto

La aplicación Android y la aplicación web han sido
ejecutadas durante el desarrollo del proyecto.


Se ha comprobado el funcionamiento del motor de cálculo
topográfico compartido en ambas plataformas.


La configuración de estilos para iOS está implementada,
pero su ejecución todavía no ha sido verificada.


Los cálculos topográficos corresponden a geometría plana
sobre coordenadas UTM, sin correcciones de escala

cartográfica ni reducción de distancias al terreno.
\## 13. Desarrollo futuro
\- Completar la gestión de colindancias.
\- Incorporar los módulos administrativos en la web.
\- Implementar una base de datos centralizada.
\- Sincronizar información entre Android y web.
\- Implementar trabajo de campo sin conexión.
\- Generar planos catastrales en PDF.
\- Incorporar mapas georreferenciados.
\- Implementar usuarios y permisos de acceso.
\- Integrar herramientas de información geográfica.
\- Verificar el funcionamiento en iOS.



\## 14. Autor
Wilson Nahun Borjas Ramirez


CATGEO SOLUCIONES
Honduras
2026

\## 15. Finalidad académica y profesional
Proyecto desarrollado como parte del proceso de aprendizaje
en el desarrollo de aplicaciones móviles y web, con una
proyección hacia la implementación de un sistema profesional
de gestión catastral y topográfica.


\---

CATGEO SOLUCIONES
Tecnología aplicada al catastro y la topografía.

## Actividad del módulo 2

En Android, abre **Inicio** y toca **Buscar parcelas de práctica**.
La pantalla usa datos ficticios para que puedas probar la actividad
sin cargar registros catastrales reales.

1. Busca por clave, municipio o estado. Si escribes un solo carácter,
   la directiva de Angular mostrará un mensaje de validación.
2. Toca una fila para abrir su detalle mediante `RouterExtensions`.
3. Desliza el listado hacia abajo para agregar una parcela ficticia.
   Verás un aviso breve de Android.
4. Toca **Estado**, selecciona una categoría y comprueba el cambio en la lista.
5. Toca dos veces **Limpiar** para borrar el filtro y ver la rotación del botón.
6. Cierra y vuelve a abrir la app para ver la pantalla de arranque de CATGEO.

Desde la carpeta principal, ejecuta `npm ci` y luego `ns run android`
con un dispositivo o emulador Android conectado.

## Actividad del módulo 3

CATGEO Soluciones incorpora consultas en línea,
almacenamiento persistente y gestión del estado
mediante Redux con NgRx Store.

### Ejecutar el servidor

Desde la carpeta servidor:

```bash
npm ci
node index.js
```

En otra terminal, iniciar Ngrok:

```bash
ngrok http 3000
```

Configurar la dirección HTTPS de Ngrok en:

src/app/services/parcelas-api.service.ts

### Funcionalidades implementadas

1. API REST desarrollada con Express.
2. Búsqueda de parcelas por clave y municipio.
3. Conexión HTTPS mediante Ngrok.
4. Servicio HTTP independiente en Angular.
5. Configuración persistente con ApplicationSettings.
6. Edición y almacenamiento del nombre de usuario.
7. Agregar y quitar parcelas favoritas.
8. Listado de favoritos almacenados en SQLite.
9. Acción Leer ahora mediante Redux.
10. Listado reactivo de parcelas en revisión mediante
    Store.select() de NgRx.

La API utiliza datos ficticios para fines académicos.
