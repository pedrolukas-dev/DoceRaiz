import { produtoImageUrl } from './product-image';

describe('produtoImageUrl', () => {
  it('preserva a URL pública retornada pela API', () => {
    const imagemApi = 'http://localhost:8080/uploads/produtos/bolo-123.png';
    expect(produtoImageUrl(imagemApi, 'Bolo de chocolate')).toBe(imagemApi);
  });

  it('usa a imagem local correspondente ao nome quando a API não retorna imagem', () => {
    expect(produtoImageUrl(null, 'Bolo Três Chocolates'))
      .toBe('/assets/images/bolos/bolo-tres-chocolates.jfif');
  });

  it('usa o fallback padrão quando a imagem e o nome não correspondem', () => {
    expect(produtoImageUrl(null, null)).toBe('/assets/images/bolos/bolo-chocolate.jfif');
  });
});
