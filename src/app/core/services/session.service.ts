import {inject, Injectable, NgZone} from '@angular/core';
import {Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment.development';
import {Router} from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class SessionService {

    private httpClient = inject(HttpClient);
    private router = inject(Router);
    private zone = inject(NgZone);

    private urlApi = environment.urlApi;

    public jwtToken = 'VdiuajS4DLTUHg';

    constructor() {
        // Keeps every open tab in sync: logging out (or in) in one tab applies to the others.
        window.addEventListener('storage', (event) => {
            if (event.key !== this.jwtToken && event.key !== null) {
                return;
            }
            this.zone.run(() => {
                if (!this.isAuthenticated()) {
                    this.router.navigate(['auth/login']);
                }
            });
        });
    }

    login(data: any): Observable<any> {
        return this.httpClient.post(`${this.urlApi}/administrator/session`, data);
    }

    saveToken(token: string) {
        localStorage.setItem(this.jwtToken, token);
    }

    logout() {
        localStorage.removeItem(this.jwtToken);
        this.router.navigate(['auth/login']);
    }

    getToken() {
        return localStorage.getItem(this.jwtToken);
    }

    isAuthenticated(): boolean {
        const token = this.getToken();

        if (!token) {
            return false;
        }

        if (this.isTokenExpired(token)) {
            localStorage.removeItem(this.jwtToken);
            return false;
        }

        return true;
    }

    /**
     * Reads the `exp` claim of the JWT. If the token can't be decoded or has no `exp`,
     * it is treated as valid and the backend remains the source of truth (401 => logout).
     */
    private isTokenExpired(token: string): boolean {
        try {
            const payload = token.replace(/^Bearer\s+/i, '').split('.')[1];
            if (!payload) {
                return false;
            }
            const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
            const {exp} = JSON.parse(atob(base64.padEnd(base64.length + (4 - base64.length % 4) % 4, '=')));
            return typeof exp === 'number' && Date.now() >= exp * 1000;
        } catch {
            return false;
        }
    }
}
