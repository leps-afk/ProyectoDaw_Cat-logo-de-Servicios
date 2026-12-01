import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, ReactiveFormsModule, ValidationErrors, Validators, FormBuilder } from '@angular/forms';

import { Pedido, EstadoPedido } from '../../models/pedido.model';
import { PedidosService } from '../../services/pedidos.service';
import { Notificacion } from '../../shared/notificacion/notificacion';
import { NotificacionService } from '../../shared/notificacion/notificacion.service';
import { ResumenPedido } from '../resumen-pedido/resumen-pedido';

function fechaNoPasada(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }

  const fecha = new Date(`${control.value}T00:00:00`);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return fecha < hoy ? { fechaPasada: true } : null;
}

@Component({
  selector: 'app-pedidos',
  imports: [ReactiveFormsModule, Notificacion, ResumenPedido],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.css',
})
export class Pedidos implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  readonly pedidosService = inject(PedidosService);
  private readonly notificacion = inject(NotificacionService);

  readonly pedidoSeleccionado = signal<Pedido | null>(null);
  private pedidoEnEdicionId: number | null = null;

  // Estos datos temporales permiten probar los combos. Se reemplazarán por los
  // servicios de Empresas y Paquetes cuando sus responsables los integren.
  readonly presupuestos = [
    { id: 1, etiqueta: 'Presupuesto #1' },
    { id: 2, etiqueta: 'Presupuesto #2' },
  ];
  readonly empresas = [
    { id: 1, nombre: 'Eventos Aurora' },
    { id: 2, nombre: 'Celebraciones Luna' },
  ];

  readonly estados: EstadoPedido[] = ['pendiente', 'confirmado', 'cancelado'];
  readonly formulario = this.formBuilder.nonNullable.group({
    presupuestoId: [0, [Validators.required, Validators.min(1)]],
    empresaId: [0, [Validators.required, Validators.min(1)]],
    fechaEvento: ['', [Validators.required, fechaNoPasada]],
    estado: ['pendiente' as EstadoPedido, Validators.required],
    requiereAnticipo: false,
    observaciones: ['', [Validators.maxLength(300)]],
  });

  ngOnInit(): void {
    void this.cargarPedidos();
  }

  async cargarPedidos(): Promise<void> {
    await this.pedidosService.cargar();
    if (this.pedidosService.error()) {
      this.notificacion.error(this.pedidosService.error()!);
    }
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.notificacion.error('Revisa los campos obligatorios antes de guardar.');
      return;
    }

    const datos = this.formulario.getRawValue();
    if (this.pedidoEnEdicionId === null) {
      const pedido = this.pedidosService.crear(datos);
      this.pedidoSeleccionado.set(pedido);
      this.notificacion.exito('Pedido creado correctamente.');
    } else {
      const pedido = this.pedidosService.actualizar(this.pedidoEnEdicionId, datos);
      if (!pedido) {
        this.notificacion.error('No fue posible actualizar el pedido.');
        return;
      }
      this.pedidoSeleccionado.set(pedido);
      this.notificacion.exito('Pedido actualizado correctamente.');
    }

    this.cancelarEdicion();
  }

  editar(pedido: Pedido): void {
    this.pedidoEnEdicionId = pedido.id;
    this.formulario.setValue({
      presupuestoId: pedido.presupuestoId,
      empresaId: pedido.empresaId,
      fechaEvento: pedido.fechaEvento,
      estado: pedido.estado,
      requiereAnticipo: pedido.requiereAnticipo,
      observaciones: pedido.observaciones,
    });
    this.pedidoSeleccionado.set(pedido);
  }

  eliminar(pedido: Pedido): void {
    if (this.pedidosService.eliminar(pedido.id)) {
      if (this.pedidoSeleccionado()?.id === pedido.id) {
        this.pedidoSeleccionado.set(null);
      }
      this.notificacion.exito('Pedido eliminado correctamente.');
    }
  }

  cancelarEdicion(): void {
    this.pedidoEnEdicionId = null;
    this.formulario.reset({
      presupuestoId: 0,
      empresaId: 0,
      fechaEvento: '',
      estado: 'pendiente',
      requiereAnticipo: false,
      observaciones: '',
    });
  }

  estaInvalido(nombre: keyof typeof this.formulario.controls): boolean {
    const control = this.formulario.controls[nombre];
    return control.invalid && (control.touched || control.dirty);
  }
}
