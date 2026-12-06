import { Routes } from '@angular/router';
import { ListaEmpresas } from './components/empresa/empresa-list/empresa-list';
import { EmpresaCrud } from './components/empresa/empresa-crud/empresa-crud';
import { CatalogoServicios } from './components/catalogo-servicios/catalogo-servicios';
import { CrudServicios } from './components/crud-servicios/crud-servicios';
import { CrudPaquete } from './components/paquete/crud-paquete/crud-paquete';
import { DetallePresupuesto } from './components/paquete/detalle-presupuesto/detalle-presupuesto';
import { CrudPedidos } from './components/pedidos/crud-pedidos/crud-pedidos';
import { ResumenPedido } from './components/pedidos/resumen-pedido/resumen-pedido';

export const routes: Routes = [
  // ruta por defecto
  {
    path: '',
    redirectTo: 'empresas',
    pathMatch: 'full'
  },
  // Persona 1: empresas
  {
    path: 'empresas',
    component: ListaEmpresas
  },
  {
    path: 'administrar-empresas',
    component: EmpresaCrud
  },
  // Persona 2: servicios
  {
    path: 'catalogo-servicios',
    component: CatalogoServicios
  },
  {
    path: 'crud-servicios',
    component: CrudServicios
  },
  // Persona 3: paquetes y presupuesto
  {
    path: 'crud-paquete',
    component: CrudPaquete
  },
  {
    path: 'detalle-presupuesto/:id', // :id = id del paquete
    component: DetallePresupuesto
  },
  {
    path: 'crud-pedidos',
    component: CrudPedidos
  },
  {
    path: 'resumen-pedido/:id',
    component: ResumenPedido
  },
  // cualquier ruta que no exista vuelve al inicio
  {
    path: '**',
    redirectTo: 'empresas'
  }
];
