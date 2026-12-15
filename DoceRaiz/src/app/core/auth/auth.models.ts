export type PerfilUsuario = 'ADMIN' | 'CLIENTE';

export interface CredenciaisLogin {
  email: string;
  senha: string;
}

export interface CadastroCliente {
  nome: string;
  email: string;
  telefone: string;
  senha: string;
}

export interface RespostaAutenticacao {
  token: string;
  usuario?: UsuarioAutenticado;
}

export interface UsuarioAutenticado {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
}
