export type EstadoPedido = 'pendiente' | 'confirmado' | 'cancelado';

export interface Pedido {
  id: number;
  presupuestoId: number;
  empresaId: number;
  fechaEvento: string;
  estado: EstadoPedido;
  requiereAnticipo: boolean;
  observaciones: string;
}
