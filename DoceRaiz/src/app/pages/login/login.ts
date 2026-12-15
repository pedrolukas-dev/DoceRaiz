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
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly carregando = signal(false);
  protected readonly mensagemErro = signal<string | null>(null);

  protected readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]],
  });

  protected enviar(): void {
    this.mensagemErro.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.carregando.set(true);
    this.auth.login(this.loginForm.getRawValue()).pipe(
      finalize(() => this.carregando.set(false)),
    ).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl?.startsWith('/')) {
          void this.router.navigateByUrl(returnUrl);
          return;
        }

        const perfil = this.auth.usuario()?.perfil;
        void this.router.navigateByUrl(perfil === 'ADMIN' ? '/admin/dashboard' : '/cliente/dashboard');
      },
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 0) {
          this.mensagemErro.set('Não foi possível conectar ao servidor de autenticação.');
        } else if (erro.status === 401) {
          this.mensagemErro.set('E-mail ou senha inválidos.');
        } else {
          this.mensagemErro.set('Não foi possível realizar o acesso. Tente novamente.');
        }
      },
    });
  }
}
