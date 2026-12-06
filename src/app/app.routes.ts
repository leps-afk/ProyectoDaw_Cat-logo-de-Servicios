import { Routes } from '@angular/router';
import { ListaEmpresas } from './components/empresa/empresa-list/empresa-list';
import { EmpresaCrud } from './components/empresa/empresa-crud/empresa-crud';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'empresas',
    pathMatch: 'full'
  },
  {
    path: 'empresas',
    component: ListaEmpresas
  },
  {
    path: 'administrar-empresas',
    component: EmpresaCrud
  }
];