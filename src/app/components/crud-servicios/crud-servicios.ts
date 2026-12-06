import {
  AfterViewInit, Component, computed, ElementRef, inject, OnInit, signal, TemplateRef, viewChild,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CATEGORIAS, EmpresaOpcion, Servicio } from '../../models/Servicio';
import { ServiciosJson } from '../../services/servicios-json';
import { AlertaMensaje } from '../shared/alerta-mensaje/alerta-mensaje';

// bootstrap se carga desde index.html, aquí solo se le hace referencia
declare const bootstrap: any;

type Aviso = { tipo: 'exito' | 'error'; texto: string };

@Component({
  selector: 'app-crud-servicios',
  imports: [ReactiveFormsModule, CurrencyPipe, MatDialogModule, AlertaMensaje],
  templateUrl: './crud-servicios.html',
  styleUrl: './crud-servicios.css',
})
export class CrudServicios implements OnInit, AfterViewInit {
  // Signals (estado)
  servicios = signal<Servicio[]>([]);
  empresas = signal<EmpresaOpcion[]>([]);
  busqueda = signal('');
  aviso = signal<Aviso | null>(null); // mensaje de la pantalla principal
  avisoForm = signal<Aviso | null>(null); // mensaje dentro del formulario

  // Computed: servicios con el nombre de su empresa y filtrados por la búsqueda
  serviciosFiltrados = computed(() => {
    const texto = this.busqueda().toLowerCase();
    return this.servicios()
      .map((s) => ({
        ...s,
        empresaNombre:
          this.empresas().find((e) => String(e.id) === String(s.empresaId))?.nombre ?? 'Sin empresa',
      }))
      .filter(
        (s) =>
          s.nombre.toLowerCase().includes(texto) ||
          s.categoria.toLowerCase().includes(texto) ||
          s.empresaNombre.toLowerCase().includes(texto),
      );
  });

  private api = inject(ServiciosJson);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);

  formServicio!: FormGroup;
  editingId: string | null = null;
  categorias = CATEGORIAS;
  modal: any;

  modalElement = viewChild.required<ElementRef>('modalServicio');
  confirmDialog = viewChild.required<TemplateRef<any>>('confirmDialog');

  ngOnInit(): void {
    this.initForm();
    this.cargarServicios();
    this.api.getEmpresas().subscribe({
      next: (data) => this.empresas.set(data),
      error: () =>
        this.mostrarAviso('error', 'No se pudieron cargar las empresas. Verifique que el servidor JSON esté encendido.'),
    });
  }

  ngAfterViewInit(): void {
    this.modal = new bootstrap.Modal(this.modalElement().nativeElement);
  }

  initForm() {
    this.formServicio = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60),
        Validators.pattern(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/)]],
      categoria: ['', Validators.required],
      precio: [null, [Validators.required, Validators.min(1)]],
      empresaId: ['', Validators.required],
      disponible: [true],
    });
  }

  cargarServicios() {
    this.api.getServicios().subscribe({
      next: (data) => this.servicios.set(data),
      error: () =>
        this.mostrarAviso('error', 'No se pudieron cargar los servicios. Verifique que el servidor JSON esté encendido.'),
    });
  }

  mostrarAviso(tipo: 'exito' | 'error', texto: string) {
    this.aviso.set({ tipo, texto });
    setTimeout(() => this.aviso.set(null), 5000);
  }

  // Devuelve el mensaje de error de un campo, o '' si no hay error
  mensajeError(campo: string): string {
    const c = this.formServicio.get(campo);
    if (!c || !c.errors || !c.touched) return '';
    if (c.errors['required']) return 'Este campo es obligatorio.';
    if (c.errors['minlength']) return `Escriba al menos ${c.errors['minlength'].requiredLength} caracteres.`;
    if (c.errors['maxlength']) return `Escriba máximo ${c.errors['maxlength'].requiredLength} caracteres.`;
    if (c.errors['min']) return `El valor mínimo es ${c.errors['min'].min}.`;
    if (c.errors['pattern']) return 'Use solo letras, números y espacios.';
    return 'Valor no válido.';
  }

  openNew() {
    this.editingId = null;
    this.avisoForm.set(null);
    this.formServicio.reset({ nombre: '', categoria: '', precio: null, empresaId: '', disponible: true });
    this.modal.show();
  }

  openEdit(servicio: Servicio) {
    this.editingId = servicio.id!;
    this.avisoForm.set(null);
    this.formServicio.reset();
    this.formServicio.patchValue({ ...servicio, empresaId: String(servicio.empresaId) });
    this.modal.show();
  }

  guardar() {
    if (this.formServicio.invalid) {
      this.formServicio.markAllAsTouched();
      return;
    }

    const raw = this.formServicio.value;
    const datos: Servicio = {
      nombre: raw.nombre.trim(),
      categoria: raw.categoria,
      precio: Number(raw.precio),
      empresaId: String(raw.empresaId),
      disponible: !!raw.disponible,
    };

    const exito = (mensaje: string) => {
      this.cargarServicios();
      this.modal.hide();
      this.mostrarAviso('exito', mensaje);
    };
    const fallo = () =>
      this.avisoForm.set({
        tipo: 'error',
        texto: 'No se pudo guardar el servicio. Revise la conexión con el servidor JSON e intente de nuevo.',
      });

    if (this.editingId != null) {
      this.api
        .updateServicio({ ...datos, id: this.editingId })
        .subscribe({ next: () => exito('Servicio actualizado correctamente.'), error: fallo });
    } else {
      this.api
        .addServicio(datos)
        .subscribe({ next: () => exito('Servicio creado correctamente.'), error: fallo });
    }
  }

  eliminar(servicio: Servicio) {
    this.dialog
      .open(this.confirmDialog(), { width: '400px', data: servicio })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.api.deleteServicio(servicio.id!).subscribe({
          next: () => {
            this.servicios.update((lista) => lista.filter((s) => s.id !== servicio.id));
            this.mostrarAviso('exito', 'Servicio eliminado correctamente.');
          },
          error: () => this.mostrarAviso('error', 'No se pudo eliminar el servicio. Intente de nuevo.'),
        });
      });
  }
}
