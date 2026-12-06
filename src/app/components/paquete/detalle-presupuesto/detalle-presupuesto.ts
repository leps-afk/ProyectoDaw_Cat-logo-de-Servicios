import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Paquete } from '../../../models/Paquete';
import { Servicio } from '../../../models/Servicio';
import { PaquetesJson } from '../../../services/paquetes-json';
import { ServiciosJson } from '../../../services/servicios-json';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';
import { CardGeneral } from '../../shared/card-general/card-general';

// Componente de solo visualización: muestra el presupuesto de un paquete sin modificarlo
@Component({
  selector: 'app-detalle-presupuesto',
  imports: [CurrencyPipe, DatePipe, RouterLink, AlertaMensaje, CardGeneral],
  templateUrl: './detalle-presupuesto.html',
  styleUrl: './detalle-presupuesto.css',
})
export class DetallePresupuesto implements OnInit {
  paquete = signal<Paquete | null>(null); // empieza vacío hasta que lleguen los datos
  servicios = signal<Servicio[]>([]);
  error = signal('');

  // Computed: solo los servicios que se eligieron en este paquete
  serviciosDelPaquete = computed(() => {
    const ids = this.paquete()?.serviciosIds.map(String) ?? [];
    return this.servicios().filter((s) => ids.includes(String(s.id)));
  });

  // Computed: total estimado (suma de precios)
  total = computed(() =>
    this.paquetesApi.calcularTotal(this.paquete()?.serviciosIds.map(String) ?? [], this.servicios()),
  );

  private paquetesApi = inject(PaquetesJson);
  private serviciosApi = inject(ServiciosJson);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    // id que llega en la ruta: detalle-presupuesto/:id
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    // se piden el paquete y el catálogo de servicios al mismo tiempo
    forkJoin({
      paquete: this.paquetesApi.getPaqueteById(id),
      servicios: this.serviciosApi.getServicios(),
    }).subscribe({
      next: (datos) => {
        this.paquete.set(datos.paquete);
        this.servicios.set(datos.servicios);
      },
      error: () =>
        this.error.set('No se encontró el presupuesto. Verifique que los servidores JSON estén encendidos.'),
    });
  }
}
