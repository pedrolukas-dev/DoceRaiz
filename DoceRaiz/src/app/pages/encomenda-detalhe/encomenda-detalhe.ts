import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  EncomendaResponse,
  HistoricoEncomendaResponse,
  StatusEncomenda,
} from '../../models/encomenda';
import { AuthService } from '../../core/auth/auth.service';
import { EncomendaService } from '../../services/encomenda.service';

@Component({
  selector: 'app-encomenda-detalhe',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './encomenda-detalhe.html',
  styleUrl: './encomenda-detalhe.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EncomendaDetalhe {
  private readonly route = inject(ActivatedRoute);
  private readonly encomendasApi = inject(EncomendaService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);

  protected readonly administrador = this.auth.possuiPerfil('ADMIN');
  protected readonly encomenda = signal<EncomendaResponse | null>(null);
  protected readonly historico = signal<HistoricoEncomendaResponse[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly erroHistorico = signal(false);
  protected readonly atualizando = signal(false);
  protected readonly mensagemStatus = signal<string | null>(null);
  protected readonly statusControl = new FormControl<StatusEncomenda>('PENDENTE', { nonNullable: true });
  protected readonly estados: StatusEncomenda[] = [
    'PENDENTE', 'EM_ANALISE', 'CONFIRMADO', 'EM_PRODUCAO',
    'PRONTO_PARA_RETIRADA', 'CONCLUIDO', 'CANCELADO',
  ];

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isInteger(id) || id < 1) {
        this.erro.set('Identificador de encomenda inválido.');
        this.carregando.set(false);
        return;
      }
      this.carregar(id);
    });
  }

  protected alterarStatus(): void {
    const encomenda = this.encomenda();
    if (!this.administrador || !encomenda) return;

    this.atualizando.set(true);
    this.mensagemStatus.set(null);
    this.encomendasApi.atualizarStatus(encomenda.id, this.statusControl.value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (atualizada) => {
          this.encomenda.set(atualizada);
          this.statusControl.setValue(atualizada.status);
          this.atualizando.set(false);
          this.mensagemStatus.set('Status da encomenda atualizado.');
          this.carregarHistorico(atualizada.id);
        },
        error: () => {
          this.atualizando.set(false);
          this.mensagemStatus.set('Não foi possível atualizar o status. Verifique suas permissões e tente novamente.');
        },
      });
  }

  protected statusLabel(status: StatusEncomenda): string {
    const labels: Record<StatusEncomenda, string> = {
      PENDENTE: 'Pendente',
      EM_ANALISE: 'Em análise',
      CONFIRMADO: 'Confirmada',
      EM_PRODUCAO: 'Em produção',
      PRONTO_PARA_RETIRADA: 'Pronta para retirada',
      CONCLUIDO: 'Concluída',
      CANCELADO: 'Cancelada',
    };
    return labels[status];
  }

  protected formatarData(data: string): string {
    const dataNormalizada = data.length === 10 ? `${data}T12:00:00` : data;
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: data.length > 10 ? 'short' : undefined })
      .format(new Date(dataNormalizada));
  }

  protected formatarPreco(valor: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  }

  protected voltarUrl(): string {
    return this.administrador ? '/admin/encomendas' : '/cliente/encomendas';
  }

  private carregar(id: number): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.encomendasApi.buscarPorId(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (encomenda) => {
        this.encomenda.set(encomenda);
        this.statusControl.setValue(encomenda.status);
        this.carregando.set(false);
        this.carregarHistorico(id);
      },
      error: () => {
        this.encomenda.set(null);
        this.erro.set('Não foi possível carregar esta encomenda. Ela pode não existir ou você não ter permissão de acesso.');
        this.carregando.set(false);
      },
    });
  }

  private carregarHistorico(id: number): void {
    this.encomendasApi.consultarHistorico(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (historico) => {
        this.historico.set(historico);
        this.erroHistorico.set(false);
      },
      error: () => this.erroHistorico.set(true),
    });
  }
}
