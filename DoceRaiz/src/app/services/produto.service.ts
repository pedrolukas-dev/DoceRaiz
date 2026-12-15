import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Produto } from '../models/produto';
import { ProdutoRequest } from '../models/produto-request';

export interface ProdutoFiltros {
  nome?: string;
  categoriaId?: number;
  apenasDisponiveis?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/produtos`;

  listar(filtros: ProdutoFiltros = {}): Observable<Produto[]> {
    let params = new HttpParams();
    if (filtros.nome?.trim()) params = params.set('nome', filtros.nome.trim());
    if (filtros.categoriaId !== undefined) params = params.set('categoriaId', filtros.categoriaId);
    if (filtros.apenasDisponiveis !== undefined) {
      params = params.set('apenasDisponiveis', filtros.apenasDisponiveis);
    }
    return this.http.get<Produto[]>(this.endpoint, { params });
  }

  buscarPorId(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.endpoint}/${id}`);
  }

  cadastrar(produto: ProdutoRequest): Observable<Produto> {
    return this.http.post<Produto>(this.endpoint, produto);
  }

  uploadImagem(id: number, arquivo: File): Observable<Produto> {
    const formData = new FormData();
    formData.append('arquivo', arquivo, arquivo.name);
    return this.http.post<Produto>(`${this.endpoint}/${id}/imagem`, formData);
  }

  atualizar(id: number, produto: ProdutoRequest): Observable<Produto> {
    return this.http.put<Produto>(`${this.endpoint}/${id}`, produto);
  }

  alterarDisponibilidade(id: number, disponivel: boolean): Observable<Produto> {
    const params = new HttpParams().set('disponivel', disponivel);
    return this.http.patch<Produto>(`${this.endpoint}/${id}/disponibilidade`, null, { params });
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`);
  }
}
