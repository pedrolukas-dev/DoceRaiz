import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CadastroCliente,
  CredenciaisLogin,
  PerfilUsuario,
  RespostaAutenticacao,
  UsuarioAutenticado,
} from './auth.models';

interface JwtPayload {
  sub?: string;
  email?: string;
  nome?: string;
  perfil?: PerfilUsuario;
  role?: PerfilUsuario | string;
  authorities?: Array<{ authority?: string }>;
  id?: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenKey = 'doce_raiz_access_token';
  private readonly usuarioKey = 'doce_raiz_usuario';
  private readonly authEndpoint = `${environment.apiUrl}/auth`;

  private readonly usuarioSignal = signal<UsuarioAutenticado | null>(this.restaurarUsuario());
  readonly usuario = this.usuarioSignal.asReadonly();
  readonly autenticado = computed(() => Boolean(this.token && this.usuarioSignal()));

  get token(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

  login(credenciais: CredenciaisLogin): Observable<RespostaAutenticacao> {
    return this.http
      .post<RespostaAutenticacao>(`${this.authEndpoint}/login`, credenciais)
      .pipe(tap((resposta) => this.salvarSessao(resposta)));
  }

  cadastrarCliente(cadastro: CadastroCliente): Observable<unknown> {
    return this.http.post<unknown>(`${this.authEndpoint}/cadastro-cliente`, cadastro);
  }

  logout(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.usuarioKey);
    this.usuarioSignal.set(null);
  }

  possuiPerfil(perfil: PerfilUsuario): boolean {
    return this.usuarioSignal()?.perfil === perfil;
  }

  private salvarSessao(resposta: RespostaAutenticacao): void {
    sessionStorage.setItem(this.tokenKey, resposta.token);

    const usuario = resposta.usuario ?? this.usuarioDoToken(resposta.token);
    if (usuario) {
      sessionStorage.setItem(this.usuarioKey, JSON.stringify(usuario));
      this.usuarioSignal.set(usuario);
    }
  }

  private restaurarUsuario(): UsuarioAutenticado | null {
    const valor = sessionStorage.getItem(this.usuarioKey);
    if (!valor) {
      return null;
    }

    try {
      return JSON.parse(valor) as UsuarioAutenticado;
    } catch {
      sessionStorage.removeItem(this.usuarioKey);
      return null;
    }
  }

  private usuarioDoToken(token: string): UsuarioAutenticado | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) {
        return null;
      }

      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const dados = JSON.parse(atob(base64)) as JwtPayload;
      const perfil = this.normalizarPerfil(dados);
      if (!perfil) {
        return null;
      }

      return {
        id: dados.id ?? 0,
        nome: dados.nome ?? dados.sub ?? 'Usuário',
        email: dados.email ?? dados.sub ?? '',
        perfil,
      };
    } catch {
      return null;
    }
  }

  private normalizarPerfil(dados: JwtPayload): PerfilUsuario | null {
    const candidatos = [
      dados.perfil,
      dados.role,
      dados.authorities?.[0]?.authority,
    ].filter((valor): valor is PerfilUsuario | string => typeof valor === 'string');

    for (const candidato of candidatos) {
      const valor = candidato.toUpperCase().replace(/^ROLE_/, '');
      if (valor === 'ADMIN' || valor === 'CLIENTE') {
        return valor;
      }
    }

    return null;
  }
}
