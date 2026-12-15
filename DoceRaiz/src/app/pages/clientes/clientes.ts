import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Cliente } from '../../models/cliente';
import { ClienteService } from '../../services/cliente.service';

@Component({
  selector: 'app-clientes',
  imports: [ReactiveFormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Clientes {
  private readonly clientesApi = inject(ClienteService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly pesquisa = new FormControl('', { nonNullable: true });
  protected readonly termo = signal('');
  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);

  protected readonly clientesFiltrados = computed(() => {
    const termo = this.termo().trim().toLocaleLowerCase('pt-BR');
    if (!termo) return this.clientes();
    return this.clientes().filter((cliente) =>
      cliente.nome.toLocaleLowerCase('pt-BR').includes(termo)
      || cliente.email.toLocaleLowerCase('pt-BR').includes(termo)
      || (cliente.telefone ?? '').toLocaleLowerCase('pt-BR').includes(termo),
    );
  });

  constructor() {
    this.pesquisa.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((termo) => this.termo.set(termo));
    this.clientesApi.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (clientes) => {
        this.clientes.set(clientes);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar a lista de clientes. Verifique sua conexão e tente novamente.');
        this.carregando.set(false);
      },
    });
  }
}
