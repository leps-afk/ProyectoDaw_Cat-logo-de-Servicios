export interface Servicio {
  id?: string; // opcional: al crear un servicio nuevo todavía no existe
  nombre: string;
  categoria: string;
  precio: number;
  empresaId: string;
  disponible: boolean;
}

// Solo lo necesario de una empresa para llenar el combo y mostrar su nombre
export interface EmpresaOpcion {
  id: string;
  nombre: string;
}

export const CATEGORIAS = ['Salón', 'Mantelería', 'Música', 'Animación', 'Decoración'];
