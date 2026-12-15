import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  EncomendaRequest,
  EncomendaResponse,
  HistoricoEncomendaResponse,
  StatusEncomenda,
} from '../models/encomenda';

export interface EncomendaFiltros {
  clienteId?: number;
  status?: StatusEncomenda;
}

@Injectable({ providedIn: 'root' })
export class EncomendaService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/encomendas`;

  listar(filtros: EncomendaFiltros = {}): Observable<EncomendaResponse[]> {
    let params = new HttpParams();
    if (filtros.clienteId !== undefined) params = params.set('clienteId', filtros.clienteId);
    if (filtros.status) params = params.set('status', filtros.status);
    return this.http.get<EncomendaResponse[]>(this.endpoint, { params });
  }

  buscarPorId(id: number): Observable<EncomendaResponse> {
    return this.http.get<EncomendaResponse>(`${this.endpoint}/${id}`);
  }

  consultarHistorico(id: number): Observable<HistoricoEncomendaResponse[]> {
    return this.http.get<HistoricoEncomendaResponse[]>(`${this.endpoint}/${id}/historico`);
  }

  criar(encomenda: EncomendaRequest): Observable<EncomendaResponse> {
    return this.http.post<EncomendaResponse>(this.endpoint, encomenda);
  }

  atualizarStatus(id: number, novoStatus: StatusEncomenda): Observable<EncomendaResponse> {
    const params = new HttpParams().set('novoStatus', novoStatus);
    return this.http.patch<EncomendaResponse>(`${this.endpoint}/${id}/status`, null, { params });
  }
}
