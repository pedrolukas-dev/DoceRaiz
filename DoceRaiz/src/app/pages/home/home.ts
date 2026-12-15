import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Produto } from '../../models/produto';
import { ProdutoService } from '../../services/produto.service';
import { produtoImageUrl, usarImagemReserva } from '../../utils/product-image';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgOptimizedImage],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly produtosApi = inject(ProdutoService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly destaques = signal<Produto[]>([]);
  protected readonly carregandoDestaques = signal(true);
  protected readonly erroDestaques = signal(false);

  constructor() {
    this.produtosApi.listar({ apenasDisponiveis: true }).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (produtos) => {
        this.destaques.set(produtos.slice(0, 3));
        this.carregandoDestaques.set(false);
      },
      error: () => {
        this.erroDestaques.set(true);
        this.carregandoDestaques.set(false);
      },
    });
  }

  protected imagemSrc(imagem: string | null, nomeProduto?: string | null): string {
    return produtoImageUrl(imagem, nomeProduto);
  }

  protected imagemFalhou(event: Event): void {
    usarImagemReserva(event);
  }
}
