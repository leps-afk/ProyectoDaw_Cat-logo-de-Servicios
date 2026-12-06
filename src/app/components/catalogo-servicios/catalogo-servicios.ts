import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { CATEGORIAS, EmpresaOpcion, Servicio } from '../../models/Servicio';
import { ServiciosJson } from '../../services/servicios-json';
import { AlertaMensaje } from '../shared/alerta-mensaje/alerta-mensaje';
import { CardGeneral } from '../shared/card-general/card-general';

@Component({
  selector: 'app-catalogo-servicios',
  imports: [CurrencyPipe, AlertaMensaje, CardGeneral],
  templateUrl: './catalogo-servicios.html',
  styleUrl: './catalogo-servicios.css',
})
export class CatalogoServicios implements OnInit {
  servicios = signal<Servicio[]>([]);
  empresas = signal<EmpresaOpcion[]>([]);
  categorias = ['Todas', ...CATEGORIAS];
  categoriaSel = signal('Todas');
  error = signal('');

  // Servicios con el nombre de su empresa, filtrados por la categoría elegida
  serviciosFiltrados = computed(() => {
    const cat = this.categoriaSel();
    return this.servicios()
      .filter((s) => cat === 'Todas' || s.categoria === cat)
      .map((s) => ({
        ...s,
        empresaNombre:
          this.empresas().find((e) => String(e.id) === String(s.empresaId))?.nombre ?? 'Sin empresa',
      }));
  });

  private api = inject(ServiciosJson);

  ngOnInit(): void {
    this.api.getServicios().subscribe({
      next: (data) => this.servicios.set(data),
      error: () => this.error.set('No se pudo cargar el catálogo. Intente de nuevo más tarde.'),
    });
    this.api.getEmpresas().subscribe({
      next: (data) => this.empresas.set(data),
      error: () => this.error.set('No se pudo cargar el catálogo. Intente de nuevo más tarde.'),
    });
  }
}
