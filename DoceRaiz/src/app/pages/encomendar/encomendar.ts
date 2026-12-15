import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { Produto } from '../../models/produto';
import { EncomendaRequest } from '../../models/encomenda';
import { ClienteService } from '../../services/cliente.service';
import { EncomendaService } from '../../services/encomenda.service';
import { ProdutoService } from '../../services/produto.service';

@Component({
  selector: 'app-encomendar',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './encomendar.html',
  styleUrl: './encomendar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Encomendar {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly clientesApi = inject(ClienteService);
  private readonly produtosApi = inject(ProdutoService);
  private readonly encomendasApi = inject(EncomendaService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly produtos = signal<Produto[]>([]);
  protected readonly clienteId = signal<number | null>(null);
  protected readonly carregando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly dataMinima = this.obterDataLocal();
  protected readonly pedidoForm = this.formBuilder.nonNullable.group({
    dataPretendida: ['', [Validators.required]],
    observacoes: ['', [Validators.maxLength(500)]],
    itens: this.formBuilder.array([this.criarItem()]),
  });

  protected get itens() {
    return this.pedidoForm.controls.itens;
  }

  private produtoInicialId: number | null = null;
  private clienteCarregado = false;
  private produtosCarregados = false;

  constructor() {
    const usuarioId = this.auth.usuario()?.usuarioId;
    if (usuarioId) {
      this.clientesApi.buscarPorUsuario(usuarioId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (cliente) => {
          this.clienteId.set(cliente.id);
          this.clienteCarregado = true;
          this.finalizarCarregamentoSePronto();
        },
        error: () => {
          this.erro.set('Não foi possível carregar o cadastro do cliente para criar a encomenda.');
          this.carregando.set(false);
        },
      });
    } else {
      this.erro.set('Sua sessão expirou. Entre novamente para solicitar uma encomenda.');
      this.carregando.set(false);
    }

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('produtoId'));
      this.produtoInicialId = Number.isInteger(id) && id > 0 ? id : null;
      this.aplicarProdutoInicial();
    });

    this.produtosApi.listar({ apenasDisponiveis: true }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (produtos) => {
        this.produtos.set(produtos);
        this.produtosCarregados = true;
        this.aplicarProdutoInicial();
        this.finalizarCarregamentoSePronto();
      },
      error: () => {
        this.erro.set('Não foi possível carregar os produtos disponíveis.');
        this.carregando.set(false);
      },
    });
  }

  protected adicionarItem(): void {
    this.itens.push(this.criarItem());
  }

  protected removerItem(index: number): void {
    if (this.itens.length > 1) this.itens.removeAt(index);
  }

  protected enviar(): void {
    this.erro.set(null);
    if (!this.clienteId() || this.pedidoForm.invalid || this.itens.invalid) {
      this.pedidoForm.markAllAsTouched();
      this.itens.markAllAsTouched();
      return;
    }

    const formulario = this.pedidoForm.getRawValue();
    const request: EncomendaRequest = {
      clienteId: this.clienteId()!,
      dataPretendida: formulario.dataPretendida,
      observacoes: formulario.observacoes.trim() || null,
      itens: formulario.itens,
    };

    this.enviando.set(true);
    this.encomendasApi.criar(request).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (encomenda) => {
        void this.router.navigate(['/cliente/encomendas', encomenda.id]);
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);
        this.erro.set(erro.status === 0
          ? 'Não foi possível conectar ao servidor. Tente novamente.'
          : erro.status === 400
            ? 'Revise os itens, a data e as observações da encomenda.'
            : 'Não foi possível registrar a encomenda. Verifique sua sessão e tente novamente.');
      },
    });
  }

  private criarItem() {
    return this.formBuilder.nonNullable.group({
      produtoId: [0, [Validators.required, Validators.min(1)]],
      quantidade: [1, [Validators.required, Validators.min(1)]],
    });
  }

  private aplicarProdutoInicial(): void {
    const id = this.produtoInicialId;
    if (id && this.produtos().some((produto) => produto.id === id)) {
      this.itens.at(0)?.get('produtoId')?.setValue(id);
    }
  }

  private finalizarCarregamentoSePronto(): void {
    if (this.clienteCarregado && this.produtosCarregados) this.carregando.set(false);
  }

  private obterDataLocal(): string {
    const hoje = new Date();
    hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
    return hoje.toISOString().slice(0, 10);
  }

  protected formatarPreco(valor: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  }
}
