import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cliente } from '../models/cliente';
import { ClienteRequest } from '../models/cliente-request';

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/clientes`;

  listar(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(this.endpoint);
  }

  buscarPorId(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.endpoint}/${id}`);
  }

  buscarPorUsuario(usuarioId: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.endpoint}/usuario/${usuarioId}`);
  }

  atualizar(id: number, cliente: ClienteRequest): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.endpoint}/${id}`, cliente);
  }
}
