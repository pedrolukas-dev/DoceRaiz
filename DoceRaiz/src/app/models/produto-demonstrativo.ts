import { CategoriaDemonstrativa } from './categoria-demonstrativa';

/** Modelo exclusivo dos dados locais temporários usados antes da integração do catálogo. */
export interface ProdutoDemonstrativo {
  id: number;
  slug: string;
  nome: string;
  descricao: string;
  descricaoCompleta: string;
  precoDemonstrativo: number;
  categoria: CategoriaDemonstrativa;
  disponivel: boolean;
  imagemUrl: string;
}
