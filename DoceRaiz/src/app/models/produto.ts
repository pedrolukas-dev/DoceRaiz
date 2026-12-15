export interface Produto {
  id: number;
  nome: string;
  descricao: string | null;
  preco: number;
  imagem: string | null;
  disponivel: boolean | null;
  categoriaId: number;
  categoriaNome: string | null;
}
