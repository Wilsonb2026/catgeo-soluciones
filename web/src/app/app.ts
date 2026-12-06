
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  Vertice,
  ResultadoTopografico,
  leerCoordenada,
  coordenadaValida,
  calcularTerreno
} from '../../../shared/topografia';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  protected readonly title = signal('CATGEO SOLUCIONES');

  moduloSeleccionado = '';

  modulos = [
    'Registro de parcelas',
    'Propietarios',
    'Medición de terrenos',
    'Consulta catastral'
  ];

  este = '';
  norte = '';

  vertices: Vertice[] = [];

  resultado: ResultadoTopografico | null = null;

  mensaje = '';

  puntosPlano: { x: number; y: number }[] = [];

  poligono = '';

  abrirModulo(modulo: string): void {
    this.moduloSeleccionado = modulo;
  }

  volverInicio(): void {
    this.moduloSeleccionado = '';
  }

  agregarVertice(): void {

    const este = leerCoordenada(this.este);
    const norte = leerCoordenada(this.norte);

    if (!coordenadaValida(este, norte)) {
      this.mensaje = 'Ingresa coordenadas UTM válidas.';
      return;
    }

    if (this.vertices.some(
      v => v.este === este && v.norte === norte
    )) {
      this.mensaje = 'Este vértice ya está registrado.';
      return;
    }

    this.vertices.push({ este, norte });

    this.este = '';
    this.norte = '';

    this.invalidarCalculo();
  }

  quitarVertice(indice: number): void {
    this.vertices.splice(indice, 1);
    this.invalidarCalculo();
  }

  calcular(): void {

    this.invalidarCalculo();

    try {

      this.resultado = calcularTerreno(this.vertices);

      this.generarPlano();

    } catch (error) {

      this.mensaje = error instanceof Error
        ? error.message
        : 'Error al calcular el terreno.';
    }
  }

  limpiarMedicion(): void {

    this.vertices = [];

    this.este = '';
    this.norte = '';

    this.invalidarCalculo();
  }

  private invalidarCalculo(): void {

    this.resultado = null;
    this.mensaje = '';
    this.puntosPlano = [];
    this.poligono = '';
  }

  private generarPlano(): void {

    const ancho = 500;
    const alto = 450;
    const margen = 65;

    const minX = Math.min(
      ...this.vertices.map(v => v.este)
    );

    const maxX = Math.max(
      ...this.vertices.map(v => v.este)
    );

    const minY = Math.min(
      ...this.vertices.map(v => v.norte)
    );

    const maxY = Math.max(
      ...this.vertices.map(v => v.norte)
    );

    const rangoX = maxX - minX;
    const rangoY = maxY - minY;

    const escala = Math.min(
      (ancho - margen * 2) / rangoX,
      (alto - margen * 2) / rangoY
    );

    const offsetX = (ancho - rangoX * escala) / 2;
    const offsetY = (alto - rangoY * escala) / 2;

    this.puntosPlano = this.vertices.map(v => ({
      x: offsetX + (v.este - minX) * escala,
      y: alto - offsetY - (v.norte - minY) * escala
    }));

    this.poligono = this.puntosPlano
      .map(p => `${p.x},${p.y}`)
      .join(' ');
  }

}
