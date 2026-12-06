import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmpresasJson } from '../../../services/empresas-json';
import { Empresa } from '../../../models/Empresa';
import { CardGeneral } from '../../shared/card-general/card-general';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-lista-empresas',
  imports: [CommonModule, CardGeneral,RouterLink],
  templateUrl: './empresa-list.html',
  styleUrl: './empresa-list.css',
})
export class ListaEmpresas implements OnInit {

  readonly title = 'Listado de Empresas';

  empresas = signal<Empresa[]>([]);

  private miservicio = inject(EmpresasJson);

  ngOnInit(): void {
    this.miservicio.getEmpresas().subscribe((data: Empresa[]) => {
      this.empresas.set(data);
    });
  }
}