import {
  AfterViewInit, Component, computed, ElementRef, inject, OnInit, signal, TemplateRef, viewChild,
} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { Paquete, TIPOS_EVENTO } from '../../../models/Paquete';
import { Servicio } from '../../../models/Servicio';
import { PaquetesJson } from '../../../services/paquetes-json';
import { ServiciosJson } from '../../../services/servicios-json';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';
import { CardGeneral } from '../../shared/card-general/card-general';

// bootstrap se carga desde index.html, aquí solo se le hace referencia
declare const bootstrap: any;

type Aviso = { tipo: 'exito' | 'error'; texto: string };

@Component({
  selector: 'app-crud-paquete',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, RouterLink, MatDialogModule, AlertaMensaje, CardGeneral],
  templateUrl: './crud-paquete.html',
  styleUrl: './crud-paquete.css',
})
export class CrudPaquete implements OnInit, AfterViewInit {
  // Signals (estado): cuando cambian, la vista se actualiza sola
  paquetes = signal<Paquete[]>([]);
  servicios = signal<Servicio[]>([]); // catálogo de la Persona 2
  serviciosElegidos = signal<string[]>([]); // ids de los servicios marcados
  sinServicios = signal(false); // para mostrar el error "elija al menos un servicio"
  busqueda = signal('');
  aviso = signal<Aviso | null>(null); // mensaje de la pantalla principal
  avisoForm = signal<Aviso | null>(null); // mensaje dentro del formulario

  // Computed: paquetes filtrados solo por cliente o tipo de evento
  paquetesFiltrados = computed(() => {
    const texto = this.busqueda().toLowerCase();
    return this.paquetes().filter(
      (p) => p.cliente.toLowerCase().includes(texto) || p.tipoEvento.toLowerCase().includes(texto),
    );
  });

  // Computed: servicios que se pueden elegir (los no disponibles solo se muestran si ya estaban elegidos)
  serviciosDisponibles = computed(() =>
    this.servicios().filter((s) => s.disponible || this.serviciosElegidos().includes(String(s.id))),
  );

  // Computed: total referencial, se recalcula solo al marcar o desmarcar servicios
  total = computed(() => this.paquetesApi.calcularTotal(this.serviciosElegidos(), this.servicios()));

  private paquetesApi = inject(PaquetesJson);
  private serviciosApi = inject(ServiciosJson);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);

  formPaquete!: FormGroup;
  editingId: string | null = null;
  tiposEvento = TIPOS_EVENTO;
  hoy = new Date().toLocaleDateString('en-CA'); // fecha de hoy 
  modal: any;

  modalElement = viewChild.required<ElementRef>('modalPaquete');
  confirmDialog = viewChild.required<TemplateRef<any>>('confirmDialog');

  ngOnInit(): void {
    this.initForm();
    this.cargarPaquetes();
    this.serviciosApi.getServicios().subscribe({
      next: (data) => this.servicios.set(data),
      error: () =>
        this.mostrarAviso('error', 'No se pudieron cargar los servicios. Verifique que el servidor JSON esté encendido.'),
    });
  }

  ngAfterViewInit(): void {
    this.modal = new bootstrap.Modal(this.modalElement().nativeElement);
  }

  // Validador propio: la fecha del evento no puede ser anterior a hoy
  fechaNoPasada = (control: AbstractControl): ValidationErrors | null =>
    control.value && control.value < this.hoy ? { fechaPasada: true } : null;

  initForm() {
    this.formPaquete = this.fb.group({
      cliente: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60),
        Validators.pattern(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/)]],
      tipoEvento: ['', Validators.required],
      numInvitados: [null, [Validators.required, Validators.min(10), Validators.max(2000)]],
      fechaEvento: ['', [Validators.required, this.fechaNoPasada]],
    });
  }

  cargarPaquetes() {
    this.paquetesApi.getPaquetes().subscribe({
      next: (data) => this.paquetes.set(data),
      error: () =>
        this.mostrarAviso('error', 'No se pudieron cargar los paquetes. Verifique que el servidor JSON esté encendido.'),
    });
  }

  mostrarAviso(tipo: 'exito' | 'error', texto: string) {
    this.aviso.set({ tipo, texto });
    setTimeout(() => this.aviso.set(null), 5000);
  }

  // Devuelve el mensaje de error de un campo, o '' si no hay error
  mensajeError(campo: string): string {
    const c = this.formPaquete.get(campo);
    if (!c || !c.errors || !c.touched) return '';
    if (c.errors['required']) return 'Este campo es obligatorio.';
    if (c.errors['minlength']) return `Escriba al menos ${c.errors['minlength'].requiredLength} caracteres.`;
    if (c.errors['maxlength']) return `Escriba máximo ${c.errors['maxlength'].requiredLength} caracteres.`;
    if (c.errors['min']) return `El valor mínimo es ${c.errors['min'].min}.`;
    if (c.errors['max']) return `El valor máximo es ${c.errors['max'].max}.`;
    if (c.errors['pattern']) return 'Use solo letras, números y espacios.';
    if (c.errors['fechaPasada']) return 'La fecha no puede ser anterior a hoy.';
    return 'Valor no válido.';
  }

  estaMarcado(id: string): boolean {
    return this.serviciosElegidos().includes(id);
  }

  // Marca o desmarca un servicio (checkbox)
  alternarServicio(id: string, marcado: boolean) {
    this.serviciosElegidos.update((lista) => (marcado ? [...lista, id] : lista.filter((x) => x !== id)));
    this.sinServicios.set(this.serviciosElegidos().length === 0);
  }

  openNew() {
    this.editingId = null;
    this.avisoForm.set(null);
    this.formPaquete.reset({ cliente: '', tipoEvento: '', numInvitados: null, fechaEvento: '' });
    this.serviciosElegidos.set([]);
    this.sinServicios.set(false);
    this.modal.show();
  }

  openEdit(paquete: Paquete) {
    this.editingId = paquete.id!;
    this.avisoForm.set(null);
    this.formPaquete.reset();
    this.formPaquete.patchValue({
      cliente: paquete.cliente,
      tipoEvento: paquete.tipoEvento,
      numInvitados: paquete.numInvitados,
      fechaEvento: paquete.fechaEvento,
    });
    this.serviciosElegidos.set(paquete.serviciosIds.map(String));
    this.sinServicios.set(false);
    this.modal.show();
  }

  guardar() {
    this.sinServicios.set(this.serviciosElegidos().length === 0);
    if (this.formPaquete.invalid || this.sinServicios()) {
      this.formPaquete.markAllAsTouched();
      return;
    }

    const raw = this.formPaquete.value;
    const datos: Paquete = {
      cliente: raw.cliente.trim(),
      tipoEvento: raw.tipoEvento,
      numInvitados: Number(raw.numInvitados),
      fechaEvento: raw.fechaEvento,
      serviciosIds: this.serviciosElegidos(),
      total: this.total(),
    };

    // No se permiten dos paquetes del mismo cliente en la misma fecha
    const repetido = this.paquetes().some(
      (p) =>
        p.id !== this.editingId &&
        p.cliente.toLowerCase() === datos.cliente.toLowerCase() &&
        p.fechaEvento === datos.fechaEvento,
    );
    if (repetido) {
      this.avisoForm.set({ tipo: 'error', texto: 'Ya existe un paquete de este cliente para esa fecha.' });
      return;
    }

    const exito = (mensaje: string) => {
      this.cargarPaquetes();
      this.modal.hide();
      this.mostrarAviso('exito', mensaje);
    };
    const fallo = () =>
      this.avisoForm.set({
        tipo: 'error',
        texto: 'No se pudo guardar el paquete. Revise la conexión con el servidor JSON e intente de nuevo.',
      });

    if (this.editingId != null) {
      this.paquetesApi
        .updatePaquete({ ...datos, id: this.editingId })
        .subscribe({ next: () => exito('Paquete actualizado correctamente.'), error: fallo });
    } else {
      this.paquetesApi
        .addPaquete(datos)
        .subscribe({ next: () => exito('Paquete creado correctamente.'), error: fallo });
    }
  }

  eliminar(paquete: Paquete) {
    this.dialog
      .open(this.confirmDialog(), { width: '400px', data: paquete })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.paquetesApi.deletePaquete(paquete.id!).subscribe({
          next: () => {
            this.paquetes.update((lista) => lista.filter((p) => p.id !== paquete.id));
            this.mostrarAviso('exito', 'Paquete eliminado correctamente.');
          },
          error: () => this.mostrarAviso('error', 'No se pudo eliminar el paquete. Intente de nuevo.'),
        });
      });
  }
}
