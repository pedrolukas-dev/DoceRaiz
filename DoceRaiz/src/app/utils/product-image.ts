const FALLBACK_IMAGE = '/assets/images/bolos/bolo-chocolate.jfif';

const LOCAL_IMAGES: Readonly<Record<string, string>> = {
  'bolo-3-chocolates.jfif': '/assets/images/bolos/bolo-tres-chocolates.jfif',
  'bolo-tres-chocolates.jfif': '/assets/images/bolos/bolo-tres-chocolates.jfif',
  'bolo-caramelo-salgado.jfif': '/assets/images/bolos/bolo-caramelo-salgado.jfif',
  'bolo-chocolate-laranja.jfif': '/assets/images/bolos/bolo-chocolate-laranja.jfif',
  'bolo-chocolate.jfif': '/assets/images/bolos/bolo-chocolate.jfif',
  'bolo-vegano.jfif': '/assets/images/bolos/bolo-vegano.jfif',
  'torta-limao.jfif': '/assets/images/tortas/torta-limao.jfif',
  'torta-morango.jfif': '/assets/images/tortas/torta-morango.jfif',
  'torta-pessego-groselha.jfif': '/assets/images/tortas/torta-pessego-groselha.jfif',
};

function normalizarNomeArquivo(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/_/g, '-')
    .replace(/[^a-z0-9.-]/g, '-');
}

export function produtoImageUrl(imagem: string | null): string {
  const valor = imagem?.trim();
  if (!valor) return FALLBACK_IMAGE;
  if (/^(https?:)?\/\//i.test(valor) || /^data:image\//i.test(valor)) return valor;

  const caminho = valor.replace(/\\/g, '/');
  const arquivo = caminho.split('/').pop() ?? '';
  const imagemLocal = LOCAL_IMAGES[normalizarNomeArquivo(arquivo)];
  if (imagemLocal) return imagemLocal;

  return `/${caminho.replace(/^\/+/, '')}`;
}

export function usarImagemReserva(event: Event): void {
  const imagem = event.target;
  if (!(imagem instanceof HTMLImageElement) || imagem.dataset['fallbackApplied']) return;

  imagem.dataset['fallbackApplied'] = 'true';
  imagem.src = FALLBACK_IMAGE;
}
