import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Pedido } from '../models/Pedido';

@Injectable({
  providedIn: 'root',
})
export class PedidosJson {
  private http = inject(HttpClient);
  private pedidosUrl = 'http://127.0.0.1:3003/pedidos';

  getPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(this.pedidosUrl);
  }

  getPedidoById(id: string): Observable<Pedido> {
    return this.http.get<Pedido>(`${this.pedidosUrl}/${id}`);
  }

  addPedido(pedido: Pedido): Observable<Pedido> {
    return this.http.post<Pedido>(this.pedidosUrl, pedido);
  }

  updatePedido(pedido: Pedido): Observable<Pedido> {
    return this.http.put<Pedido>(`${this.pedidosUrl}/${pedido.id}`, pedido);
  }

  deletePedido(id: string): Observable<void> {
    return this.http.delete<void>(`${this.pedidosUrl}/${id}`);
  }
}
