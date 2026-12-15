import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { EncomendaResponse, StatusEncomenda } from '../../models/encomenda';
import { ClienteService } from '../../services/cliente.service';
import { EncomendaService } from '../../services/encomenda.service';

@Component({
  selector: 'app-encomendas',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './encomendas.html',
  styleUrl: './encomendas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Encomendas {
  private readonly auth = inject(AuthService);
  private readonly clientesApi = inject(ClienteService);
  private readonly encomendasApi = inject(EncomendaService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly administrador = this.auth.possuiPerfil('ADMIN');
  protected readonly statusFiltro = new FormControl<StatusEncomenda | ''>('', { nonNullable: true });
  protected readonly encomendas = signal<EncomendaResponse[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly estados: StatusEncomenda[] = [
    'PENDENTE', 'EM_ANALISE', 'CONFIRMADO', 'EM_PRODUCAO',
    'PRONTO_PARA_RETIRADA', 'CONCLUIDO', 'CANCELADO',
  ];

  private clienteId: number | null = null;

  constructor() {
    this.statusFiltro.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.carregar());

    if (this.administrador) {
      this.carregar();
      return;
    }

    const usuarioId = this.auth.usuario()?.usuarioId;
    if (!usuarioId) {
      this.erro.set('Não foi possível identificar a conta autenticada. Entre novamente.');
      this.carregando.set(false);
      return;
    }

    this.clientesApi.buscarPorUsuario(usuarioId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (cliente) => {
        this.clienteId = cliente.id;
        this.carregar();
      },
      error: () => {
        this.erro.set('Não foi possível carregar os dados do cliente.');
        this.carregando.set(false);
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
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(new Date(data));
  }

  protected formatarPreco(valor: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  }

  private carregar(): void {
    if (!this.administrador && this.clienteId === null) return;
    this.carregando.set(true);
    this.erro.set(null);
    const status = this.statusFiltro.value || undefined;
    this.encomendasApi.listar({ clienteId: this.administrador ? undefined : this.clienteId!, status })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (encomendas) => {
          this.encomendas.set(encomendas);
          this.carregando.set(false);
        },
        error: () => {
          this.erro.set('Não foi possível carregar as encomendas. Tente novamente.');
          this.carregando.set(false);
        },
      });
  }
}
