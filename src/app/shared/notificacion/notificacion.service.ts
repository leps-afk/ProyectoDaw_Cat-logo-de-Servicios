import { Injectable, signal } from '@angular/core';

export type TipoNotificacion = 'exito' | 'error';

export interface NotificacionMensaje {
  texto: string;
  tipo: TipoNotificacion;
}

@Injectable({ providedIn: 'root' })
export class NotificacionService {
  private readonly mensajeSignal = signal<NotificacionMensaje | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;

  readonly mensaje = this.mensajeSignal.asReadonly();

  exito(texto: string): void {
    this.mostrar({ texto, tipo: 'exito' });
  }

  error(texto: string): void {
    this.mostrar({ texto, tipo: 'error' });
  }

  cerrar(): void {
    if (this.temporizador) {
      clearTimeout(this.temporizador);
    }
    this.mensajeSignal.set(null);
  }

  private mostrar(mensaje: NotificacionMensaje): void {
    this.cerrar();
    this.mensajeSignal.set(mensaje);
    this.temporizador = setTimeout(() => this.cerrar(), 4000);
  }
}
