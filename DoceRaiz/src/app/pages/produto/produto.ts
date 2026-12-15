import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Produto as ProdutoModel } from '../../models/produto';
import { ProdutoService } from '../../services/produto.service';
import { produtoImageUrl, usarImagemReserva } from '../../utils/product-image';

@Component({
  selector: 'app-produto',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './produto.html',
  styleUrl: './produto.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Produto {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly produtosApi = inject(ProdutoService);

  protected readonly produto = signal<ProdutoModel | undefined>(undefined);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isInteger(id) || id < 1) {
        this.produto.set(undefined);
        this.carregando.set(false);
        return;
      }
      this.carregando.set(true);
      this.erro.set(null);
      this.produtosApi.buscarPorId(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (produto) => {
          this.produto.set(produto);
          this.carregando.set(false);
        },
        error: (erro: HttpErrorResponse) => {
          this.produto.set(undefined);
          this.carregando.set(false);
          this.erro.set(erro.status === 0
            ? 'Não foi possível conectar à confeitaria. Tente novamente.'
            : 'Este produto não está disponível no catálogo.');
        },
      });
    });
  }

  protected imagemSrc(imagem: string | null, nomeProduto?: string | null): string {
    return produtoImageUrl(imagem, nomeProduto);
  }

  protected imagemFalhou(event: Event): void {
    usarImagemReserva(event);
  }

  protected formatarPreco(produto: ProdutoModel): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(produto.preco);
  }
}
