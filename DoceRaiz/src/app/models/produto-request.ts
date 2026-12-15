export interface ProdutoRequest {
  nome: string;
  descricao?: string | null;
  preco: number;
  imagem?: string | null;
  disponivel?: boolean | null;
  categoriaId: number;
}
