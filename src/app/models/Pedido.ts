export type EstadoPedido = 'pendiente' | 'confirmado' | 'cancelado';

export interface Pedido {
  id?: string;
  paqueteId: string;
  empresaId: string;
  fechaEvento: string;
  estado: EstadoPedido;
  requiereAnticipo: boolean;
  observaciones: string;
}
