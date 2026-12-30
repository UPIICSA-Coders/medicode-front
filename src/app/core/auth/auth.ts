import { Injectable, computed, signal } from '@angular/core';
import type { UserRole, UserSession } from '../models/user.model';

const MOCK_USERNAME = 'admin';
const MOCK_PASSWORD = 'password';
const MOCK_ROLE: UserRole = 'admin';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly _session = signal<UserSession | null>(null);

  readonly session = this._session.asReadonly();
  readonly currentUser = computed(() => this._session()?.username ?? '');
  readonly userRole = computed<UserRole | null>(() => this._session()?.role ?? null);
  readonly rememberSession = computed(() => this._session()?.rememberSession ?? false);
  readonly isAuthenticated = computed(() => this._session() !== null);

  async login(username: string, password: string, rememberSession = false): Promise<boolean> {
    // Local mock validation without API call
    await new Promise((resolve) => setTimeout(resolve, 650));

    if (username.trim() === MOCK_USERNAME && password === MOCK_PASSWORD) {
      this._session.set({
        username: MOCK_USERNAME,
        role: MOCK_ROLE,
        rememberSession,
      });
      return true;
    }

    return false;
  }

  logout(): void {
    this._session.set(null);
  }
}
