import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Categoria } from '../../models/categoria';
import { Produto } from '../../models/produto';
import { CategoriaService } from '../../services/categoria.service';
import { ProdutoRequest } from '../../models/produto-request';
import { ProdutoService } from '../../services/produto.service';
import { produtoImageUrl, usarImagemReserva } from '../../utils/product-image';

interface ImagemSelecionada {
  arquivo: File;
  previewUrl: string;
}

@Component({
  selector: 'app-admin-produtos',
  imports: [NgOptimizedImage, ReactiveFormsModule],
  templateUrl: './admin-produtos.html',
  styleUrl: './admin-produtos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminProdutos {
  private readonly formBuilder = inject(FormBuilder);
  private readonly produtosApi = inject(ProdutoService);
  private readonly categoriasApi = inject(CategoriaService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly produtos = signal<Produto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly carregandoProdutos = signal(true);
  protected readonly carregandoCategorias = signal(true);
  protected readonly salvando = signal(false);
  protected readonly produtoEmUpload = signal<number | null>(null);
  protected readonly imagemNova = signal<ImagemSelecionada | null>(null);
  protected readonly imagensDeProdutos = signal<Record<number, ImagemSelecionada>>({});
  protected readonly erro = signal<string | null>(null);
  protected readonly sucesso = signal<string | null>(null);
  protected readonly imagemErro = signal<string | null>(null);
  protected readonly produtoForm = this.formBuilder.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(120)]],
    descricao: ['', [Validators.maxLength(500)]],
    preco: [0, [Validators.required, Validators.min(0.01)]],
    categoriaId: [0, [Validators.required, Validators.min(1)]],
    disponivel: [true],
  });

  constructor() {
    this.carregarProdutos();
    this.carregarCategorias();
    this.destroyRef.onDestroy(() => {
      const urls = [
        this.imagemNova()?.previewUrl,
        ...Object.values(this.imagensDeProdutos()).map((imagem) => imagem.previewUrl),
      ];
      for (const url of urls) if (url) URL.revokeObjectURL(url);
    });
  }

  protected selecionarImagemNova(event: Event): void {
    const input = event.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    this.limparImagemNova();
    const imagem = this.validarImagem(arquivo);
    if (!imagem) {
      input.value = '';
      return;
    }
    this.imagemNova.set(imagem);
    input.value = '';
  }

  protected selecionarImagemProduto(event: Event, produtoId: number): void {
    const input = event.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    this.limparImagemProduto(produtoId);
    const imagem = this.validarImagem(arquivo);
    if (!imagem) {
      input.value = '';
      return;
    }
    this.imagensDeProdutos.update((selecionadas) => ({ ...selecionadas, [produtoId]: imagem }));
    input.value = '';
  }

  protected cadastrarProduto(): void {
    this.erro.set(null);
    this.sucesso.set(null);
    this.imagemErro.set(null);
    if (this.produtoForm.invalid || !this.categorias().length) {
      this.produtoForm.markAllAsTouched();
      if (!this.categorias().length) this.erro.set('Cadastre uma categoria antes de cadastrar produtos.');
      return;
    }

    const valores = this.produtoForm.getRawValue();
    const dados: ProdutoRequest = {
      nome: valores.nome.trim(),
      descricao: valores.descricao.trim() || null,
      preco: valores.preco,
      disponivel: valores.disponivel,
      categoriaId: valores.categoriaId,
    };
    const arquivo = this.imagemNova()?.arquivo;
    this.salvando.set(true);
    this.produtosApi.cadastrar(dados).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (criado) => {
        if (!arquivo) {
          this.atualizarLista(criado);
          this.finalizarCadastro('Produto cadastrado com sucesso.');
          return;
        }
        this.produtosApi.uploadImagem(criado.id, arquivo).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: (atualizado) => {
            this.atualizarLista(atualizado);
            this.finalizarCadastro('Produto cadastrado e imagem enviada com sucesso.');
          },
          error: (erro: HttpErrorResponse) => {
            this.atualizarLista(criado);
            this.resetarFormulario();
            this.salvando.set(false);
            this.erro.set(null);
            this.sucesso.set('Produto cadastrado, mas não foi possível enviar a imagem. Selecione uma imagem na lista e tente novamente.');
            this.imagemErro.set(this.mensagemErroApi(erro, 'upload'));
          },
        });
      },
      error: (erro: HttpErrorResponse) => {
        this.salvando.set(false);
        this.erro.set(this.mensagemErroApi(erro, 'cadastro'));
      },
    });
  }

  protected enviarImagemProduto(produto: Produto): void {
    const imagem = this.imagensDeProdutos()[produto.id];
    if (!imagem || this.produtoEmUpload() !== null) return;
    this.erro.set(null);
    this.sucesso.set(null);
    this.imagemErro.set(null);
    this.produtoEmUpload.set(produto.id);
    this.produtosApi.uploadImagem(produto.id, imagem.arquivo).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (atualizado) => {
        this.atualizarLista(atualizado);
        this.limparImagemProduto(produto.id);
        this.produtoEmUpload.set(null);
        this.sucesso.set(`Imagem de “${atualizado.nome}” atualizada com sucesso.`);
      },
      error: (erro: HttpErrorResponse) => {
        this.produtoEmUpload.set(null);
        this.imagemErro.set(this.mensagemErroApi(erro, 'upload'));
      },
    });
  }

  protected carregarProdutos(): void {
    this.carregandoProdutos.set(true);
    this.erro.set(null);
    this.produtosApi.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (produtos) => {
        this.produtos.set(produtos);
        this.carregandoProdutos.set(false);
      },
      error: () => {
        this.carregandoProdutos.set(false);
        this.erro.set('Não foi possível carregar os produtos. Verifique a API e suas permissões de administrador.');
      },
    });
  }

  protected imagemSrc(produto: Produto): string {
    return produtoImageUrl(produto.imagem, produto.nome);
  }

  protected imagemFalhou(event: Event): void {
    usarImagemReserva(event);
  }

  protected formatarPreco(preco: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(preco);
  }

  private carregarCategorias(): void {
    this.categoriasApi.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (categorias) => {
        this.categorias.set(categorias);
        this.carregandoCategorias.set(false);
      },
      error: () => {
        this.carregandoCategorias.set(false);
        this.erro.set('Não foi possível carregar as categorias. Confira se a API está disponível.');
      },
    });
  }

  private validarImagem(arquivo: File): ImagemSelecionada | null {
    this.imagemErro.set(null);
    const tiposAceitos = ['image/png', 'image/jpeg', 'image/gif'];
    if (!tiposAceitos.includes(arquivo.type)) {
      this.imagemErro.set('Escolha uma imagem PNG, JPEG ou GIF.');
      return null;
    }
    if (arquivo.size > 5 * 1024 * 1024) {
      this.imagemErro.set('A imagem deve ter no máximo 5 MB.');
      return null;
    }
    return { arquivo, previewUrl: URL.createObjectURL(arquivo) };
  }

  private finalizarCadastro(mensagem: string): void {
    this.resetarFormulario();
    this.salvando.set(false);
    this.sucesso.set(mensagem);
  }

  private resetarFormulario(): void {
    this.produtoForm.reset({ nome: '', descricao: '', preco: 0, categoriaId: 0, disponivel: true });
    this.limparImagemNova();
  }

  private limparImagemNova(): void {
    const atual = this.imagemNova();
    if (atual) URL.revokeObjectURL(atual.previewUrl);
    this.imagemNova.set(null);
  }

  private limparImagemProduto(produtoId: number): void {
    const selecionada = this.imagensDeProdutos()[produtoId];
    if (selecionada) URL.revokeObjectURL(selecionada.previewUrl);
    this.imagensDeProdutos.update((imagens) => {
      const atualizadas = { ...imagens };
      delete atualizadas[produtoId];
      return atualizadas;
    });
  }

  private atualizarLista(produto: Produto): void {
    this.produtos.update((produtos) => {
      const indice = produtos.findIndex((item) => item.id === produto.id);
      if (indice < 0) return [produto, ...produtos];
      return produtos.map((item) => item.id === produto.id ? produto : item);
    });
  }

  private mensagemErroApi(erro: HttpErrorResponse, operacao: 'cadastro' | 'upload'): string {
    if (erro.status === 0) return 'Não foi possível conectar à API. Verifique se o servidor está ativo.';
    if (erro.status === 401 || erro.status === 403) return 'Acesso negado. Entre com uma conta de administrador.';
    if (erro.status === 400 || erro.status === 413) {
      return operacao === 'upload'
        ? 'A API rejeitou a imagem. Confira o formato PNG, JPEG ou GIF e o limite de 5 MB.'
        : 'A API rejeitou os dados. Confira nome, preço e categoria.';
    }
    return operacao === 'upload'
      ? 'Falha ao enviar a imagem. Tente novamente.'
      : 'Falha ao cadastrar o produto. Tente novamente.';
  }
}
