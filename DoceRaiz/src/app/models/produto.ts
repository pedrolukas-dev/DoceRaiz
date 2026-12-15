import { Categoria } from './categoria';

export interface Produto {
  id: number;
  slug: string;
  nome: string;
  descricao: string;
  descricaoCompleta: string;
  precoDemonstrativo: number;
  categoria: Categoria;
  disponivel: boolean;
  imagemUrl: string;
}
