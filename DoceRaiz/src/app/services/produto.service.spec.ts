import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { jwtInterceptor } from '../core/interceptors/jwt-interceptor';
import { environment } from '../../environments/environment';

import { ProdutoService } from './produto.service';

describe('ProdutoService', () => {
  let service: ProdutoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { token: () => 'token-admin-teste', autenticado: () => true, logout: () => undefined },
        },
      ],
    });
    service = TestBed.inject(ProdutoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envia imagem como multipart no campo arquivo e adiciona o JWT pelo interceptor', () => {
    const arquivo = new File(['imagem'], 'bolo.png', { type: 'image/png' });
    let produtoRecebido = false;

    service.uploadImagem(27, arquivo).subscribe((produto) => {
      produtoRecebido = produto.id === 27 && produto.imagem === 'http://localhost:8080/uploads/produtos/bolo.png';
    });

    const requisicao = http.expectOne(`${environment.apiUrl}/produtos/27/imagem`);
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.headers.get('Authorization')).toBe('Bearer token-admin-teste');
    expect(requisicao.request.headers.has('Content-Type')).toBe(false);
    expect(requisicao.request.body).toBeInstanceOf(FormData);
    const arquivoEnviado = (requisicao.request.body as FormData).get('arquivo');
    expect(arquivoEnviado).toBeInstanceOf(File);
    expect((arquivoEnviado as File).name).toBe('bolo.png');

    requisicao.flush({
      id: 27,
      nome: 'Bolo de chocolate',
      descricao: null,
      preco: 90,
      imagem: 'http://localhost:8080/uploads/produtos/bolo.png',
      disponivel: true,
      categoriaId: 1,
      categoriaNome: 'Bolos',
    });
    expect(produtoRecebido).toBe(true);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
