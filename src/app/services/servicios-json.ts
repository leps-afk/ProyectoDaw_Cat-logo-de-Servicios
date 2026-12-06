import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EmpresaOpcion, Servicio } from '../models/Servicio';

@Injectable({
  providedIn: 'root',
})
export class ServiciosJson {
  private http = inject(HttpClient);

  // Cada archivo JSON se levanta con json-server en su propio puerto (ver cambios_globales.txt)
  private serviciosUrl = 'http://127.0.0.1:3001/servicios';
  private empresasUrl = 'http://127.0.0.1:3000/empresas';

  getServicios(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.serviciosUrl);
  }

  // Lista de empresas para el combo del formulario
  getEmpresas(): Observable<EmpresaOpcion[]> {
    return this.http.get<EmpresaOpcion[]>(this.empresasUrl);
  }

  // post: agrega un servicio nuevo
  addServicio(servicio: Servicio): Observable<Servicio> {
    return this.http.post<Servicio>(this.serviciosUrl, servicio);
  }

  // put: modifica un servicio existente
  updateServicio(servicio: Servicio): Observable<Servicio> {
    return this.http.put<Servicio>(`${this.serviciosUrl}/${servicio.id}`, servicio);
  }

  // delete: elimina un servicio
  deleteServicio(id: string): Observable<void> {
    return this.http.delete<void>(`${this.serviciosUrl}/${id}`);
  }
}
