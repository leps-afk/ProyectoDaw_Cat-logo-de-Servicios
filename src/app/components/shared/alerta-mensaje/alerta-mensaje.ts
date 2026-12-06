import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-alerta-mensaje',
  imports: [],
  templateUrl: './alerta-mensaje.html',
  styleUrl: './alerta-mensaje.css',
})
export class AlertaMensaje {
  // datos que recibe del componente padre
  tipo = input<'exito' | 'error'>('exito');
  mensaje = input.required<string>();
  // evento que avisa al padre que se pulsó la X
  cerrar = output<void>();
}
