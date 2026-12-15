import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PRODUTOS_DEMO } from '../../data/produtos-demonstrativos';
import { Produto as ProdutoModel } from '../../models/produto';

@Component({
  selector: 'app-produto',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './produto.html',
  styleUrl: './produto.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Produto {
  private readonly route = inject(ActivatedRoute);

  protected readonly produto = signal<ProdutoModel | undefined>(undefined);

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('id') ?? '';
      this.produto.set(PRODUTOS_DEMO.find((item) => item.slug === slug));
    });
  }

  protected formatarPreco(produto: ProdutoModel): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(produto.precoDemonstrativo);
  }
}
