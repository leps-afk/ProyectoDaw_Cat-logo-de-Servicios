import { AfterViewInit, Component, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Empresa } from '../../../models/Empresa';
import { Paquete } from '../../../models/Paquete';
import { EstadoPedido, Pedido } from '../../../models/Pedido';
import { EmpresasJson } from '../../../services/empresas-json';
import { PaquetesJson } from '../../../services/paquetes-json';
import { PedidosJson } from '../../../services/pedidos-json';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';

declare const bootstrap: any;

type Aviso = { tipo: 'exito' | 'error'; texto: string };

@Component({
  selector: 'app-crud-pedidos',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, AlertaMensaje],
  templateUrl: './crud-pedidos.html',
  styleUrl: './crud-pedidos.css',
})
export class CrudPedidos implements OnInit, AfterViewInit {
  pedidos = signal<Pedido[]>([]);
  paquetes = signal<Paquete[]>([]);
  empresas = signal<Empresa[]>([]);
  aviso = signal<Aviso | null>(null);
  avisoForm = signal<Aviso | null>(null);

  private pedidosApi = inject(PedidosJson);
  private paquetesApi = inject(PaquetesJson);
  private empresasApi = inject(EmpresasJson);
  private fb = inject(FormBuilder);

  formPedido!: FormGroup;
  editingId: string | null = null;
  estados: EstadoPedido[] = ['pendiente', 'confirmado', 'cancelado'];
  hoy = new Date().toLocaleDateString('en-CA');
  modal: any;

  modalElement = viewChild.required<ElementRef>('modalPedido');

  ngOnInit(): void {
    this.initForm();
    this.cargarPedidos();
    this.cargarPaquetes();
    this.cargarEmpresas();
  }

  ngAfterViewInit(): void {
    this.modal = new bootstrap.Modal(this.modalElement().nativeElement);
  }

  fechaNoPasada = (control: AbstractControl): ValidationErrors | null =>
    control.value && control.value < this.hoy ? { fechaPasada: true } : null;

  initForm(): void {
    this.formPedido = this.fb.group({
      paqueteId: ['', Validators.required],
      empresaId: ['', Validators.required],
      fechaEvento: ['', [Validators.required, this.fechaNoPasada]],
      estado: ['pendiente', Validators.required],
      requiereAnticipo: [false],
      observaciones: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]],
    });
  }

  cargarPedidos(): void {
    this.pedidosApi.getPedidos().subscribe({
      next: (datos) => this.pedidos.set(datos),
      error: () => this.mostrarAviso('error', 'No se pudieron cargar los pedidos. Verifique el servidor JSON.'),
    });
  }

  cargarPaquetes(): void {
    this.paquetesApi.getPaquetes().subscribe({
      next: (datos) => this.paquetes.set(datos),
      error: () => this.mostrarAviso('error', 'No se pudieron cargar los presupuestos disponibles.'),
    });
  }

  cargarEmpresas(): void {
    this.empresasApi.getEmpresas().subscribe({
      next: (datos) => this.empresas.set(datos.filter((empresa) => empresa.estado)),
      error: () => this.mostrarAviso('error', 'No se pudieron cargar las empresas disponibles.'),
    });
  }

  mostrarAviso(tipo: 'exito' | 'error', texto: string): void {
    this.aviso.set({ tipo, texto });
    setTimeout(() => this.aviso.set(null), 5000);
  }

  mensajeError(campo: string): string {
    const control = this.formPedido.get(campo);
    if (!control || !control.errors || !control.touched) return '';
    if (control.errors['required']) return 'Este campo es obligatorio.';
    if (control.errors['minlength']) return `Escriba al menos ${control.errors['minlength'].requiredLength} caracteres.`;
    if (control.errors['maxlength']) return `Escriba máximo ${control.errors['maxlength'].requiredLength} caracteres.`;
    if (control.errors['fechaPasada']) return 'La fecha no puede ser anterior a hoy.';
    return 'Valor no válido.';
  }

  nombrePaquete(id: string): string {
    const paquete = this.paquetes().find((item) => String(item.id) === String(id));
    return paquete ? `${paquete.cliente} · ${paquete.tipoEvento}` : 'Sin presupuesto';
  }

  nombreEmpresa(id: string): string {
    return this.empresas().find((item) => String(item.id) === String(id))?.nombre ?? 'Sin empresa';
  }

  openNew(): void {
    this.editingId = null;
    this.avisoForm.set(null);
    this.formPedido.reset({
      paqueteId: '',
      empresaId: '',
      fechaEvento: '',
      estado: 'pendiente',
      requiereAnticipo: false,
      observaciones: '',
    });
    this.modal.show();
  }

  openEdit(pedido: Pedido): void {
    this.editingId = pedido.id ?? null;
    this.avisoForm.set(null);
    this.formPedido.reset();
    this.formPedido.patchValue({ ...pedido });
    this.modal.show();
  }

  guardar(): void {
    if (this.formPedido.invalid) {
      this.formPedido.markAllAsTouched();
      return;
    }

    const raw = this.formPedido.value;
    const datos: Pedido = {
      paqueteId: String(raw.paqueteId),
      empresaId: String(raw.empresaId),
      fechaEvento: raw.fechaEvento,
      estado: raw.estado,
      requiereAnticipo: !!raw.requiereAnticipo,
      observaciones: raw.observaciones.trim(),
    };

    const repetido = this.pedidos().some(
      (pedido) => pedido.id !== this.editingId && pedido.paqueteId === datos.paqueteId,
    );
    if (repetido) {
      this.avisoForm.set({ tipo: 'error', texto: 'Ese presupuesto ya está asociado a un pedido.' });
      return;
    }

    const exito = (texto: string) => {
      this.cargarPedidos();
      this.modal.hide();
      this.mostrarAviso('exito', texto);
    };
    const fallo = () =>
      this.avisoForm.set({ tipo: 'error', texto: 'No se pudo guardar el pedido. Intente nuevamente.' });

    if (this.editingId) {
      this.pedidosApi.updatePedido({ ...datos, id: this.editingId }).subscribe({
        next: () => exito('Pedido actualizado correctamente.'),
        error: fallo,
      });
    } else {
      this.pedidosApi.addPedido(datos).subscribe({
        next: () => exito('Pedido creado correctamente.'),
        error: fallo,
      });
    }
  }

  eliminar(pedido: Pedido): void {
    if (!pedido.id || !confirm(`¿Eliminar el pedido de ${this.nombrePaquete(pedido.paqueteId)}?`)) return;
    this.pedidosApi.deletePedido(pedido.id).subscribe({
      next: () => {
        this.pedidos.update((lista) => lista.filter((item) => item.id !== pedido.id));
        this.mostrarAviso('exito', 'Pedido eliminado correctamente.');
      },
      error: () => this.mostrarAviso('error', 'No se pudo eliminar el pedido. Intente nuevamente.'),
    });
  }
}
