import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Produto } from '../models/produto';

@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/produtos`;

  listar(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.endpoint);
  }

  buscarPorId(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.endpoint}/${id}`);
  }

  buscarPorSlug(slug: string): Observable<Produto> {
    return this.http.get<Produto>(`${this.endpoint}/slug/${slug}`);
  }
}
