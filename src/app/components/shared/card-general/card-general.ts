import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-card-general',
  imports: [MatCardModule],
  templateUrl: './card-general.html',
  styleUrl: './card-general.css',
})
export class CardGeneral {
  titulo = input.required<string>();
  subtitulo = input<string>('');
  detalle = input<string>('');
  imagen = input<string | null>(null);
  etiqueta = input<string>('');
  etiquetaActiva = input<boolean>(true); // true = verde oliva, false = gris
}
