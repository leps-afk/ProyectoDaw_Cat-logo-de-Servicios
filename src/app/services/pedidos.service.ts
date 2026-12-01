import { Injectable, signal } from '@angular/core';

import { Pedido } from '../models/pedido.model';

@Injectable({ providedIn: 'root' })
export class PedidosService {
  private readonly pedidosSignal = signal<Pedido[]>([]);
  private readonly cargandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly pedidos = this.pedidosSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  async cargar(): Promise<void> {
    if (this.pedidosSignal().length > 0 || this.cargandoSignal()) {
      return;
    }

    this.cargandoSignal.set(true);
    this.errorSignal.set(null);

    try {
      const respuesta = await fetch('json/pedidos.json');
      if (!respuesta.ok) {
        throw new Error('No se pudieron cargar los pedidos.');
      }

      this.pedidosSignal.set((await respuesta.json()) as Pedido[]);
    } catch {
      this.errorSignal.set('No se pudieron cargar los pedidos. Intenta nuevamente.');
    } finally {
      this.cargandoSignal.set(false);
    }
  }

  crear(pedido: Omit<Pedido, 'id'>): Pedido {
    const nuevoPedido: Pedido = { ...pedido, id: Date.now() };
    this.pedidosSignal.update((pedidos) => [...pedidos, nuevoPedido]);
    return nuevoPedido;
  }

  actualizar(id: number, cambios: Omit<Pedido, 'id'>): Pedido | null {
    const pedidoActual = this.pedidosSignal().find((pedido) => pedido.id === id);
    if (!pedidoActual) {
      return null;
    }

    const pedidoActualizado = { ...cambios, id };
    this.pedidosSignal.update((pedidos) =>
      pedidos.map((pedido) => (pedido.id === id ? pedidoActualizado : pedido)),
    );
    return pedidoActualizado;
  }

  eliminar(id: number): boolean {
    const pedidos = this.pedidosSignal();
    if (!pedidos.some((pedido) => pedido.id === id)) {
      return false;
    }

    this.pedidosSignal.set(pedidos.filter((pedido) => pedido.id !== id));
    return true;
  }
}
