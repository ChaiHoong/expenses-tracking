import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "./auth.service";
import { environment } from "../../../../environments/environment";
import { catchError, switchMap, throwError } from "rxjs";

export const authInterceptor: HttpInterceptorFn = (request, next) => {
    const auth = inject(AuthService);
    const isApiRequest = request.url.startsWith(environment.apiUrl);
    const isAuthRequest =
        request.url.startsWith(`${environment.apiUrl}/login`) ||
        request.url.startsWith(`${environment.apiUrl}/signup`);

    const token = auth.accessToken;
    const outgoingRequest = isApiRequest && !isAuthRequest && token
        ? request.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
        })
        : request;

    return next(outgoingRequest).pipe(
        catchError((error: unknown) => {
            if (
                !(error instanceof HttpErrorResponse) ||
                error.status !== 401 ||
                !isApiRequest ||
                isAuthRequest
            ) {
                return throwError(() => error);
            }

            return auth.refreshAccessToken().pipe(
                switchMap(newToken =>
                    next(request.clone({
                        setHeaders: { Authorization: `Bearer ${newToken}` }
                    }))
                ),
                catchError(refreshError => {
                    auth.clearAccessToken();
                    return throwError(() => refreshError);
                })
            );
        })
    )
}