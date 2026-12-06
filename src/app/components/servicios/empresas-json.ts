
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Empresa } from '../../models/Empresa';

@Injectable({
  providedIn: 'root',
})
export class EmpresasJson {

  private empresasUrl = 'http://127.0.0.1:3000/empresas';

  constructor(private http: HttpClient) {}

  // Obtener todas las empresas
  getEmpresas(): Observable<Empresa[]> {
    return this.http.get<Empresa[]>(this.empresasUrl);
  }

  // Obtener una empresa por su id
  getEmpresaById(id: number): Observable<Empresa> {
    return this.http.get<Empresa>(`${this.empresasUrl}/${id}`);
  }

  // Obtener empresas activas
  getEmpresaActiva(): Observable<Empresa[]> {
    return this.getEmpresas().pipe(
      map((empresas) => empresas.filter((empresa) => empresa.estado === true))
    );
  }

  // Buscar empresa por nombre
  searchEmpresasByName(nombre: string): Observable<Empresa[]> {
    return this.getEmpresas().pipe(
      map((empresas) =>
        empresas.filter((empresa) =>
          empresa.nombre.toLowerCase().includes(nombre.toLowerCase())
        )
      )
    );
  }

  // Agregar una empresa
  addEmpresa(empresa: Empresa): Observable<Empresa> {
    return this.http.post<Empresa>(this.empresasUrl, empresa);
  }

  // Actualizar una empresa
  updateEmpresa(empresa: Empresa): Observable<Empresa> {
    const urlEmpresaEditar = `${this.empresasUrl}/${empresa.id}`;
    return this.http.put<Empresa>(urlEmpresaEditar, empresa);
  }

  // Eliminar una empresa
  deleteEmpresa(id: number): Observable<void> {
    const urlEmpresaEliminar = `${this.empresasUrl}/${id}`;
    return this.http.delete<void>(urlEmpresaEliminar);
  }
}
