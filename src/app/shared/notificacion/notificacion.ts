import { Component, inject } from '@angular/core';

import { NotificacionService } from './notificacion.service';

@Component({
  selector: 'app-notificacion',
  imports: [],
  templateUrl: './notificacion.html',
  styleUrl: './notificacion.css',
})
export class Notificacion {
  readonly notificacionService = inject(NotificacionService);
}
