import { Component, input } from '@angular/core';

import { Pedido } from '../../models/pedido.model';

@Component({
  selector: 'app-resumen-pedido',
  imports: [],
  templateUrl: './resumen-pedido.html',
  styleUrl: './resumen-pedido.css',
})
export class ResumenPedido {
  readonly pedido = input<Pedido | null>(null);
}
