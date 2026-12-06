import { Component, signal, inject, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmpresasJson } from '../../../services/empresas-json';
import { Empresa } from '../../../models/Empresa';
import { CardGeneral } from '../../shared/card-general/card-general';
import { RouterLink } from '@angular/router';

declare var bootstrap: any;

@Component({
  selector: 'app-lista-empresas',
  imports: [CommonModule, CardGeneral, RouterLink],
  templateUrl: './empresa-list.html',
  styleUrl: './empresa-list.css',
})
export class ListaEmpresas implements OnInit, AfterViewInit {

  readonly title = 'Listado de Empresas';

  empresas = signal<Empresa[]>([]);
  empresaSeleccionada = signal<Empresa | null>(null);

  @ViewChild('detalleEmpresaModalRef') modalElementRef!: ElementRef;
  private modalDetalle: any;

  private miservicio = inject(EmpresasJson);

  ngOnInit(): void {
    this.miservicio.getEmpresas().subscribe((data: Empresa[]) => {
      this.empresas.set(data);
    });
  }

  ngAfterViewInit(): void {
    if (this.modalElementRef?.nativeElement) {
      this.modalDetalle = new bootstrap.Modal(this.modalElementRef.nativeElement);
    }
  }

  verDetalle(empresa: Empresa): void {
    this.empresaSeleccionada.set(empresa);
    this.modalDetalle?.show();
  }

  cerrarDetalle(): void {
    this.modalDetalle?.hide();
  }
}