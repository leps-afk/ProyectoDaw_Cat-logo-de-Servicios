import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Paquete } from '../models/Paquete';
import { Servicio } from '../models/Servicio';

@Injectable({
  providedIn: 'root',
})
export class PaquetesJson {
  private http = inject(HttpClient);

  // npx json-server --watch public/json/paquetes.json --port 3002
  private paquetesUrl = 'http://127.0.0.1:3002/paquetes';

  getPaquetes(): Observable<Paquete[]> {
    return this.http.get<Paquete[]>(this.paquetesUrl);
  }

  // Un paquete por su id 
  getPaqueteById(id: string): Observable<Paquete> {
    return this.http.get<Paquete>(`${this.paquetesUrl}/${id}`);
  }

  //agrega un paquete nuevo
  addPaquete(paquete: Paquete): Observable<Paquete> {
    return this.http.post<Paquete>(this.paquetesUrl, paquete);
  }

  //modifica un paquete existente
  updatePaquete(paquete: Paquete): Observable<Paquete> {
    return this.http.put<Paquete>(`${this.paquetesUrl}/${paquete.id}`, paquete);
  }

  //elimina un paquete
  deletePaquete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.paquetesUrl}/${id}`);
  }

  // Total estimado
  calcularTotal(ids: string[], catalogo: Servicio[]): number {
    return catalogo
      .filter((s) => ids.includes(String(s.id)))
      .reduce((suma, s) => suma + s.precio, 0);
  }
}
