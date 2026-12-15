import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly carregando = signal(false);
  protected readonly mensagemErro = signal<string | null>(null);
  protected readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]],
  });

  protected entrar(): void {
    this.mensagemErro.set(null);
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.carregando.set(true);
    this.auth.login(this.loginForm.getRawValue()).pipe(
      finalize(() => this.carregando.set(false)),
    ).subscribe({
      next: (resposta) => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl?.startsWith('/') && !returnUrl.startsWith('//')) {
          void this.router.navigateByUrl(returnUrl);
        } else {
          void this.router.navigate([resposta.perfil === 'ADMIN' ? '/admin/dashboard' : '/cliente/dashboard']);
        }
      },
      error: (erro: unknown) => this.mensagemErro.set(this.mensagemParaErro(erro)),
    });
  }

  private mensagemParaErro(erro: unknown): string {
    if (erro instanceof HttpErrorResponse) {
      if (erro.status === 0) return 'Não foi possível conectar ao servidor. Tente novamente.';
      if (erro.status === 401) return 'E-mail ou senha inválidos.';
      if (erro.status === 400) return 'Informe um e-mail válido e uma senha.';
    }
    if (erro instanceof Error && erro.message.includes('token')) {
      return 'O servidor não retornou um token de acesso válido.';
    }
    return 'Não foi possível entrar no momento. Tente novamente.';
  }
}
