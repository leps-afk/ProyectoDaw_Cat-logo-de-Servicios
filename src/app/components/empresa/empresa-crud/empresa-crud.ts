
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Component, inject, signal, ViewChild, ElementRef, OnInit, AfterViewInit } from '@angular/core';
import { EmpresasJson } from '../../../services/empresas-json';
import { Empresa } from '../../../models/Empresa';
import { Validators as validators } from '@angular/forms';
import { FormGroup, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';
import { RouterLink } from '@angular/router';
declare const bootstrap: any;

@Component({
  selector: 'app-empresa-crud',
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    AlertaMensaje,
    RouterLink
  ],
  templateUrl: './empresa-crud.html',
  styleUrl: './empresa-crud.css',
})
export class EmpresaCrud implements OnInit, AfterViewInit {

  empresas = signal<Empresa[]>([]);

  mostrarAlerta = signal(false);
  tipoAlerta = signal<'exito' | 'error'>('exito');
  mensajeAlerta = signal('');

  private miservicio = inject(EmpresasJson);

  formEmpresa!: FormGroup;

  editingId: number | null = null;

  modalRef: any;

  formBuilder = inject(FormBuilder);

  constructor() {}

  ngOnInit(): void {
    this.cargarEmpresas();
    this.initForm();
  }

  // Cargar empresas
  cargarEmpresas() {
    this.miservicio.getEmpresas().subscribe((data: Empresa[]) => {
      this.empresas.set(data);
    });
  }

  // Mostrar alerta
  mostrarMensaje(mensaje: string) {
    this.tipoAlerta.set('exito');
    this.mensajeAlerta.set(mensaje);
    this.mostrarAlerta.set(true);

    
  }

  // Cerrar alerta
  cerrarAlerta() {
    console.log('Se ejecutó el evento de cerrar');
    this.mostrarAlerta.set(false);
  }

  // Inicializar formulario
  initForm() {
    this.formEmpresa = this.formBuilder.group({
      nombre: ['', [
        validators.required,
        validators.minLength(3),
        validators.maxLength(100)
      ]],
      ruc: ['', [
        validators.required,
        validators.pattern(/^[0-9]{13}$/)
      ]],
      correo: ['', [
        validators.required,
        validators.email
      ]],
      telefono: ['', [
        validators.required,
        validators.pattern(/^[0-9]{10}$/)
      ]],
      direccion: ['', [
        validators.required
      ]],
      descripcion: ['', [
        validators.required,
        validators.minLength(5)
      ]],
      redSocial: [''],
      estado: [true]
    });
  }

  // Referencia al modal
  @ViewChild('empresaModalRef') modalElement!: ElementRef;

  ngAfterViewInit(): void {
    this.modalRef = new bootstrap.Modal(this.modalElement.nativeElement);
  }

  // Buscar empresas
  search(busq: HTMLInputElement) {
    const parametro = busq.value.toLowerCase();

    if (parametro.trim() === '') {
      this.cargarEmpresas();
      return;
    }

    this.miservicio.searchEmpresasByName(parametro).subscribe((datos: Empresa[]) => {
      this.empresas.set(datos);
    });
  }

  // Eliminar empresa
  delete(empresa: Empresa) {
    const confirmado = confirm(`¿Estás seguro de eliminar la empresa ${empresa.nombre}?`);

    if (confirmado) {
      this.miservicio.deleteEmpresa(empresa.id!).subscribe({
        next: () => {
          this.mostrarMensaje('Empresa eliminada correctamente');
          this.cargarEmpresas();
        },
        error: () => {
          this.tipoAlerta.set('error');
          this.mensajeAlerta.set('No se pudo eliminar la empresa');
          this.mostrarAlerta.set(true);
        }
      });
    }
  }

  // Abrir formulario para nueva empresa
  openNew() {
    this.editingId = null;

    this.formEmpresa.reset({
      nombre: '',
      ruc: '',
      correo: '',
      telefono: '',
      direccion: '',
      descripcion: '',
      redSocial: '',
      estado: true
    });

    this.modalRef.show();
  }

  // Abrir formulario para editar empresa
  openEdit(empresa: Empresa) {
    this.editingId = empresa.id!;
    this.formEmpresa.patchValue(empresa);
    this.modalRef.show();
  }

  // Guardar empresa nueva o editada
  save() {
    if (this.formEmpresa.invalid) {
      this.formEmpresa.markAllAsTouched();
      return;
    }

    const data = this.formEmpresa.value;

    if (this.editingId != null) {

      const dataConId = {
        ...data,
        id: this.editingId
      };

      this.miservicio.updateEmpresa(dataConId).subscribe({
        next: () => {
          this.modalRef.hide();
          this.mostrarMensaje('Empresa actualizada correctamente');
          this.cargarEmpresas();
        },
        error: () => {
          this.tipoAlerta.set('error');
          this.mensajeAlerta.set('No se pudo actualizar la empresa');
          this.mostrarAlerta.set(true);
        }
      });

    } else {

      this.miservicio.addEmpresa(data).subscribe({
        next: () => {
          this.modalRef.hide();
          this.mostrarMensaje('Empresa registrada correctamente');
          this.cargarEmpresas();
        },
        error: () => {
          this.tipoAlerta.set('error');
          this.mensajeAlerta.set('No se pudo registrar la empresa');
          this.mostrarAlerta.set(true);
        }
      });

    }
  }
}
