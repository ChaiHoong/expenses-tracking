import { inject, Injectable } from "@angular/core";
import { finalize, firstValueFrom, map, Observable, shareReplay } from "rxjs";
import { ApiService } from "../services/api.service";

@Injectable({providedIn: 'root' })
export class AuthService {
    private api = inject(ApiService);
    private currentAccessToken: string | null = null;
    private refreshRequest: Observable<string> | null = null;

    get accessToken(): string | null {
        return this.currentAccessToken;
    }

    setAccessToken(token: string): void {
        this.currentAccessToken = token;
    }

    clearAccessToken(): void {
        this.currentAccessToken = null;
    }

    refreshAccessToken(): Observable<string> {
        if (!this.refreshRequest) {
            this.refreshRequest = this.api.refreshSession().pipe(
                map(response => {
                    this.setAccessToken(response.token);
                    return response.token;
                }),
                finalize(() => {
                    this.refreshRequest = null;
                }),
                shareReplay(1)
            )
        }
        return this.refreshRequest;
    }

    async restoreSession(): Promise<void> {
        try {
            await firstValueFrom(this.refreshAccessToken());
        }
        catch {
            this.clearAccessToken();
        }
    }

    async logout(): Promise<void> {
        try {
            await firstValueFrom(this.api.logout());
        }
        catch {
            this.clearAccessToken();
        }
    }
}