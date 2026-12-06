// Tipos de evento que se muestran en el combo del formulario
export const TIPOS_EVENTO = [
  'Boda',
  'Cumpleaños',
  'Quinceañera',
  'Graduación',
  'Evento corporativo',
  'Baby shower',
];

export interface Paquete {
  id?: string; // opcional: al crear un paquete nuevo todavía no existe
  cliente: string;
  tipoEvento: string;
  numInvitados: number;
  fechaEvento: string; // formato yyyy-MM-dd
  serviciosIds: string[]; // ids de los servicios elegidos (ver models/Servicio.ts)
  total: number; // total referencial = suma de los precios de los servicios elegidos
}
