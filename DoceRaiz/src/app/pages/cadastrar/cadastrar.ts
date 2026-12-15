import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-cadastrar',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './cadastrar.html',
  styleUrl: './cadastrar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cadastrar {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  protected readonly carregando = signal(false);
  protected readonly mensagemErro = signal<string | null>(null);
  protected readonly mensagemSucesso = signal<string | null>(null);

  protected readonly cadastroForm = this.formBuilder.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    telefone: ['', [Validators.required]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected enviar(): void {
    this.mensagemErro.set(null);
    this.mensagemSucesso.set(null);

    if (this.cadastroForm.invalid) {
      this.cadastroForm.markAllAsTouched();
      return;
    }

    this.carregando.set(true);
    this.auth.cadastrarCliente(this.cadastroForm.getRawValue()).pipe(
      finalize(() => this.carregando.set(false)),
    ).subscribe({
      next: () => {
        this.cadastroForm.reset();
        this.mensagemSucesso.set('Cadastro enviado com sucesso. Aguarde a confirmação do servidor.');
      },
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 0) {
          this.mensagemErro.set('Não foi possível conectar ao servidor para concluir o cadastro.');
        } else if (erro.status === 409) {
          this.mensagemErro.set('Já existe um cadastro com este e-mail.');
        } else if (erro.status === 400) {
          this.mensagemErro.set('Revise os dados informados e tente novamente.');
        } else {
          this.mensagemErro.set('Não foi possível concluir o cadastro no momento.');
        }
      },
    });
  }
}
