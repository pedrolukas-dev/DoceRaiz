export type PerfilUsuario = 'ADMIN' | 'CLIENTE';

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface CadastroRequest {
  nome: string;
  email: string;
  senha: string;
  telefone: string;
}

export interface AuthResponse {
  usuarioId: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  /** O endpoint de cadastro omite este campo; o login retorna o JWT. */
  token?: string;
}
