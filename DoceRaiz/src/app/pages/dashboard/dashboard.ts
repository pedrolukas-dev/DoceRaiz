import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardResumo } from '../../models/dashboard';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly dashboardApi = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly resumo = signal<DashboardResumo | null>(null);
  protected readonly carregando = signal(true);
  protected readonly erro = signal(false);
  protected readonly indicadores = computed(() => {
    const resumo = this.resumo();
    if (!resumo) return [];
    return [
      { titulo: 'Produtos', valor: resumo.totalProdutos },
      { titulo: 'Categorias', valor: resumo.totalCategorias },
      { titulo: 'Clientes', valor: resumo.totalClientes },
      { titulo: 'Encomendas', valor: resumo.totalEncomendas },
      { titulo: 'Pendentes', valor: resumo.encomendasPendentes },
      { titulo: 'Em produção', valor: resumo.encomendasEmProducao },
      { titulo: 'Concluídas', valor: resumo.encomendasConcluidas },
    ];
  });

  constructor() {
    this.dashboardApi.consultarResumo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (resumo) => {
        this.resumo.set(resumo);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }
}
