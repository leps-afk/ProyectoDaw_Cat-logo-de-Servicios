import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Empresa } from '../../../models/Empresa';
import { Paquete } from '../../../models/Paquete';
import { Pedido } from '../../../models/Pedido';
import { EmpresasJson } from '../../../services/empresas-json';
import { PaquetesJson } from '../../../services/paquetes-json';
import { PedidosJson } from '../../../services/pedidos-json';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';
import { CardGeneral } from '../../shared/card-general/card-general';

type Aviso = { tipo: 'exito' | 'error'; texto: string };

@Component({
  selector: 'app-resumen-pedido',
  imports: [RouterLink, DatePipe, AlertaMensaje, CardGeneral],
  templateUrl: './resumen-pedido.html',
  styleUrl: './resumen-pedido.css',
})
export class ResumenPedido implements OnInit {
  pedido = signal<Pedido | null>(null);
  paquete = signal<Paquete | null>(null);
  empresa = signal<Empresa | null>(null);
  aviso = signal<Aviso | null>(null);

  private route = inject(ActivatedRoute);
  private pedidosApi = inject(PedidosJson);
  private paquetesApi = inject(PaquetesJson);
  private empresasApi = inject(EmpresasJson);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.aviso.set({ tipo: 'error', texto: 'No se encontró el pedido solicitado.' });
      return;
    }

    this.pedidosApi.getPedidoById(id).subscribe({
      next: (pedido) => {
        this.pedido.set(pedido);
        this.cargarPaquete(pedido.paqueteId);
        this.cargarEmpresa(pedido.empresaId);
      },
      error: () => this.aviso.set({ tipo: 'error', texto: 'No se pudo cargar el pedido.' }),
    });
  }

  cargarPaquete(id: string): void {
    this.paquetesApi.getPaqueteById(id).subscribe({
      next: (paquete) => this.paquete.set(paquete),
      error: () => this.aviso.set({ tipo: 'error', texto: 'No se pudo cargar el presupuesto asociado.' }),
    });
  }

  cargarEmpresa(id: string): void {
    this.empresasApi.getEmpresaById(Number(id)).subscribe({
      next: (empresa) => this.empresa.set(empresa),
      error: () => this.aviso.set({ tipo: 'error', texto: 'No se pudo cargar la empresa asociada.' }),
    });
  }
}
