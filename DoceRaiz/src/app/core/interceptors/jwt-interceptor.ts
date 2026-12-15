import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
	const auth = inject(AuthService);
	const router = inject(Router);
	const token = auth.token();
	const isApiRequest = request.url.startsWith(environment.apiUrl);
	const outgoingRequest = token && isApiRequest
		? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
		: request;

	return next(outgoingRequest).pipe(
		catchError((error: unknown) => {
			if (error instanceof HttpErrorResponse && error.status === 401 && auth.autenticado()) {
				const returnUrl = router.url;
				auth.logout();
				void router.navigate(['/login'], { queryParams: { returnUrl } });
			}
			return throwError(() => error);
		}),
	);
};
