import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, CadastroRequest, LoginRequest, PerfilUsuario } from './auth.models';

type AuthenticatedSession = AuthResponse & { token: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly authEndpoint = `${environment.apiUrl}/auth`;
  private readonly sessionKey = 'doce-raiz-auth-session';
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly sessionSignal = signal<AuthenticatedSession | null>(this.readSession());

  readonly sessao = this.sessionSignal.asReadonly();
  readonly autenticado = computed(() => Boolean(this.sessionSignal()?.token));
  readonly token = computed(() => this.sessionSignal()?.token ?? null);
  readonly usuario = computed(() => {
    const sessao = this.sessionSignal();
    return sessao
      ? { usuarioId: sessao.usuarioId, nome: sessao.nome, email: sessao.email, perfil: sessao.perfil }
      : null;
  });

  cadastrarCliente(cadastro: CadastroRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authEndpoint}/cadastro`, cadastro);
  }

  login(credenciais: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authEndpoint}/login`, credenciais).pipe(
      map((resposta) => {
        if (!resposta.token) {
          throw new Error('A API não retornou o token de autenticação.');
        }
        this.definirSessao({ ...resposta, token: resposta.token });
        return resposta;
      }),
    );
  }

  logout(): void {
    this.sessionSignal.set(null);
    this.removeSessionFromStorage();
  }

  possuiPerfil(perfil: PerfilUsuario): boolean {
    return this.sessionSignal()?.perfil === perfil;
  }

  private definirSessao(sessao: AuthenticatedSession): void {
    this.sessionSignal.set(sessao);
    if (!this.isBrowser) return;
    try {
      sessionStorage.setItem(this.sessionKey, JSON.stringify(sessao));
    } catch {
      // A sessão permanece reativa na aba atual mesmo se o navegador bloquear storage.
    }
  }

  private readSession(): AuthenticatedSession | null {
    if (!this.isBrowser) return null;
    try {
      const stored = sessionStorage.getItem(this.sessionKey);
      if (!stored) return null;
      const parsed: unknown = JSON.parse(stored);
      if (!this.isAuthenticatedSession(parsed) || this.isTokenExpired(parsed.token)) {
        this.removeSessionFromStorage();
        return null;
      }
      return parsed;
    } catch {
      this.removeSessionFromStorage();
      return null;
    }
  }

  private isAuthenticatedSession(value: unknown): value is AuthenticatedSession {
    if (typeof value !== 'object' || value === null) return false;
    const session = value as Record<string, unknown>;
    return typeof session['usuarioId'] === 'number'
      && typeof session['nome'] === 'string'
      && typeof session['email'] === 'string'
      && (session['perfil'] === 'ADMIN' || session['perfil'] === 'CLIENTE')
      && typeof session['token'] === 'string'
      && session['token'].length > 0;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = token.split('.')[1];
      if (!payload) return false;
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const claims: unknown = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
      if (typeof claims !== 'object' || claims === null) return false;
      const expiration = (claims as Record<string, unknown>)['exp'];
      return typeof expiration === 'number' && expiration * 1000 <= Date.now();
    } catch {
      return false;
    }
  }

  private removeSessionFromStorage(): void {
    if (!this.isBrowser) return;
    try {
      sessionStorage.removeItem(this.sessionKey);
    } catch {
      // Storage indisponível: o signal ainda é limpo em memória.
    }
  }
}
