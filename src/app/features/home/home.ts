import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogOut, lucideShieldCheck } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { Auth } from '../../core/auth/auth';

@Component({
  selector: 'app-home',
  imports: [TranslocoDirective, NgIcon, HlmCardImports, HlmButtonImports, HlmBadgeImports],
  providers: [provideIcons({ lucideShieldCheck, lucideLogOut })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'home'">
      <main class="flex min-h-svh w-full items-center justify-center bg-muted/40 p-4 md:p-8">
        <hlm-card class="w-full max-w-md shadow-sm">
          <hlm-card-header class="items-center text-center">
            <div class="mb-2 flex size-10 items-center justify-center rounded-full bg-secondary text-foreground">
              <ng-icon name="lucideShieldCheck" />
            </div>
            <span hlmBadge variant="secondary">{{ t('activeSession') }}</span>
            <h1 hlmCardTitle class="mt-2 text-lg font-semibold tracking-tight">
              {{ t('welcome', { name: auth.currentUser() }) }}
            </h1>
            <p hlmCardDescription>
              {{ t('description') }}
            </p>
          </hlm-card-header>

          <hlm-card-footer class="justify-center">
            <button hlmBtn variant="outline" type="button" (click)="logout()">
              <ng-icon name="lucideLogOut" data-icon="inline-start" />
              {{ t('logout') }}
            </button>
          </hlm-card-footer>
        </hlm-card>
      </main>
    </ng-container>
  `,
})
export class Home {
  protected readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  protected async logout(): Promise<void> {
    this.auth.logout();
    toast.success(this.transloco.translate('home.toasts.loggedOut'));
    await this.router.navigateByUrl('/login');
  }
}
