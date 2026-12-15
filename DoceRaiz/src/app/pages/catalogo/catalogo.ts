import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CATEGORIAS_DEMO, PRODUTOS_DEMO } from '../../data/produtos-demonstrativos';
import { Produto } from '../../models/produto';

@Component({
  selector: 'app-catalogo',
  imports: [NgOptimizedImage, ReactiveFormsModule, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Catalogo {
  private readonly route = inject(ActivatedRoute);

  protected readonly categorias = CATEGORIAS_DEMO;
  protected readonly pesquisa = new FormControl('', { nonNullable: true });
  protected readonly termoPesquisa = signal('');
  protected readonly categoriaSelecionada = signal('Todos');

  protected readonly produtosFiltrados = computed(() => {
    const termo = this.termoPesquisa().trim().toLocaleLowerCase('pt-BR');
    const categoria = this.categoriaSelecionada();

    return PRODUTOS_DEMO.filter((produto) => {
      const correspondeCategoria = categoria === 'Todos' || produto.categoria.nome === categoria;
      const correspondePesquisa = !termo
        || produto.nome.toLocaleLowerCase('pt-BR').includes(termo)
        || produto.descricao.toLocaleLowerCase('pt-BR').includes(termo);
      return correspondeCategoria && correspondePesquisa;
    });
  });

  constructor() {
    this.pesquisa.valueChanges.subscribe((valor) => this.termoPesquisa.set(valor));

    this.route.queryParamMap.subscribe((params) => {
      const categoria = params.get('categoria');
      this.categoriaSelecionada.set(categoria === 'Bolos' || categoria === 'Tortas' ? categoria : 'Todos');
    });
  }

  protected selecionarCategoria(categoria: string): void {
    this.categoriaSelecionada.set(categoria);
  }

  protected formatarPreco(produto: Produto): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(produto.precoDemonstrativo);
  }
}
