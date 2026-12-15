import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Categoria } from '../../models/categoria';
import { Produto } from '../../models/produto';
import { CategoriaService } from '../../services/categoria.service';
import { ProdutoService } from '../../services/produto.service';
import { produtoImageUrl, usarImagemReserva } from '../../utils/product-image';

@Component({
  selector: 'app-catalogo',
  imports: [NgOptimizedImage, ReactiveFormsModule, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Catalogo {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly produtosApi = inject(ProdutoService);
  private readonly categoriasApi = inject(CategoriaService);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly pesquisa = new FormControl('', { nonNullable: true });
  protected readonly termoPesquisa = signal('');
  protected readonly categoriaSelecionada = signal('Todos');
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);

  protected readonly produtosFiltrados = computed(() => {
    const termo = this.termoPesquisa().trim().toLocaleLowerCase('pt-BR');
    const categoria = this.categoriaSelecionada();

    return this.produtos().filter((produto) => {
      const correspondeCategoria = categoria === 'Todos'
        || this.categorias().find((item) => item.nome === categoria)?.id === produto.categoriaId;
      const correspondePesquisa = !termo
        || produto.nome.toLocaleLowerCase('pt-BR').includes(termo)
        || (produto.descricao ?? '').toLocaleLowerCase('pt-BR').includes(termo);
      return correspondeCategoria && correspondePesquisa;
    });
  });

  constructor() {
    this.pesquisa.valueChanges.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((valor) => {
      this.termoPesquisa.set(valor);
      this.carregarProdutos();
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const categoria = params.get('categoria');
      this.categoriaSelecionada.set(categoria === 'Bolos' || categoria === 'Tortas' ? categoria : 'Todos');
      this.carregarProdutos();
    });

    this.categoriasApi.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (categorias) => {
        this.categorias.set(categorias);
        this.carregarProdutos();
      },
      error: () => this.erro.set('Não foi possível carregar as categorias. Os produtos ainda podem ser pesquisados.'),
    });
  }

  protected selecionarCategoria(categoria: string): void {
    this.categoriaSelecionada.set(categoria);
    this.carregarProdutos();
  }

  protected imagemSrc(imagem: string | null, nomeProduto?: string | null): string {
    return produtoImageUrl(imagem, nomeProduto);
  }

  protected imagemFalhou(event: Event): void {
    usarImagemReserva(event);
  }

  protected formatarPreco(produto: Produto): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(produto.preco);
  }

  private carregarProdutos(): void {
    const nome = this.termoPesquisa().trim();
    const categoriaId = this.categorias().find((categoria) => categoria.nome === this.categoriaSelecionada())?.id;
    this.carregando.set(true);
    this.erro.set(null);
    this.produtosApi.listar({ nome: nome || undefined, categoriaId }).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (produtos) => {
        this.produtos.set(produtos);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.produtos.set([]);
        this.carregando.set(false);
        this.erro.set(erro.status === 0
          ? 'Não foi possível conectar à confeitaria. Tente novamente.'
          : 'Não foi possível carregar os produtos no momento.');
      },
    });
  }
}
