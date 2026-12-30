import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, email, form, required, submit } from '@angular/forms/signals';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideMailCheck } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

@Component({
  selector: 'app-recover-access',
  imports: [
    FormField,
    RouterLink,
    TranslocoDirective,
    NgIcon,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmButtonImports,
    HlmAlertImports,
    HlmSpinnerImports,
  ],
  providers: [
    provideIcons({
      lucideCircleAlert,
      lucideMailCheck,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex w-full justify-center' },
  template: `
    <ng-container *transloco="let t">
      <!-- 02.4a · Recuperar Contraseña / 02.4b · Enlace Expirado -->
      <hlm-card
        class="w-full max-w-[440px] gap-4 rounded-[12px] border border-[#d2e2ec] bg-white p-9 shadow-none ring-0"
      >
        <div class="flex flex-col items-center gap-4">
          <div class="flex items-center gap-2.5">
            <img
              src="triage-icon.png"
              [alt]="t('brand.logoAlt')"
              class="size-16 rounded-[6px] object-contain"
            />
            <span class="text-[32px] font-semibold leading-normal text-[#112236]">
              {{ t('brand.name') }}
            </span>
          </div>

          <h1 class="text-[22px] font-semibold leading-normal text-[#112236]">
            {{ t('auth.recover.title') }}
          </h1>

          <p class="w-full text-[13px] leading-normal text-[#5f768c]">
            {{ t('auth.recover.subtitle') }}
          </p>
        </div>

        <form
          class="flex flex-col gap-4"
          novalidate
          (submit)="onSubmit($event)"
        >
          @if (isExpired() && !isSubmitted()) {
            <hlm-alert
              variant="destructive"
              class="gap-3 rounded-[8px] border-destructive/50 bg-white p-4"
            >
              <ng-icon name="lucideCircleAlert" class="mt-0.5 size-4" />
              <h2 hlmAlertTitle class="text-sm font-medium leading-none">
                {{ t('auth.recover.expired.title') }}
              </h2>
              <p hlmAlertDescription class="text-xs leading-5">
                {{ t('auth.recover.expired.description') }}
              </p>
            </hlm-alert>
          }

          @if (isSubmitted()) {
            <hlm-alert class="gap-3 rounded-[8px] border-[#d2e2ec] bg-[#f4f8fa] p-4">
              <ng-icon name="lucideMailCheck" class="mt-0.5 size-4 text-[#112236]" />
              <h2 hlmAlertTitle class="text-sm font-medium leading-none text-[#112236]">
                {{ t('auth.recover.submitted.title') }}
              </h2>
              <p hlmAlertDescription class="text-xs leading-5 text-[#5f768c]">
                {{ t('auth.recover.submitted.description') }}
              </p>
            </hlm-alert>
          }

          <hlm-field class="gap-2">
            <label
              hlmFieldLabel
              for="recover-email"
              class="text-sm font-medium leading-5 text-[#020617]"
            >
              {{ t('auth.recover.emailLabel') }}
            </label>
            <input
              id="recover-email"
              hlmInput
              type="email"
              autocomplete="email"
              [placeholder]="t('auth.recover.emailPlaceholder')"
              class="h-10 rounded-[6px] border-[#e2e8f0] bg-white px-3 py-2.5 text-sm placeholder:text-[#64748b] md:text-sm"
              [formField]="recoverForm.email"
            />
            <hlm-field-error
              [forceShow]="
                recoverForm.email().touched() &&
                recoverForm.email().errors().length > 0
              "
            >
              @if (recoverForm.email().errors()[0]?.message; as errorKey) {
                {{ t(errorKey) }}
              }
            </hlm-field-error>
          </hlm-field>

          <button
            hlmBtn
            type="submit"
            class="h-10 w-full rounded-[6px] bg-[#0f172a] px-3 py-2 text-sm font-medium text-[#f8fafc] hover:bg-[#0f172a]/90"
            [disabled]="isSubmitting()"
          >
            @if (isSubmitting()) {
              <hlm-spinner [attr.aria-label]="t('auth.recover.spinnerAria')" />
              {{ t('auth.recover.submitting') }}
            } @else {
              {{ t('auth.recover.submit') }}
            }
          </button>

          <a
            hlmBtn
            variant="outline"
            routerLink="/login"
            class="h-10 w-full rounded-[6px] border-[#e2e8f0] bg-white px-3 py-2 text-sm font-medium text-[#0f172a] hover:bg-[#f4f8fa]"
          >
            {{ t('auth.recover.backToLogin') }}
          </a>
        </form>
      </hlm-card>
    </ng-container>
  `,
})
export class RecoverAccess {
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);

  protected readonly isExpired = signal(
    this.route.snapshot.queryParamMap.get('expired') === 'true',
  );
  protected readonly isSubmitting = signal(false);
  protected readonly isSubmitted = signal(false);

  protected readonly recoverModel = signal({
    email: '',
  });

  protected readonly recoverForm = form(this.recoverModel, (schemaPath) => {
    required(schemaPath.email, {
      message: 'auth.recover.validation.emailRequired',
    });
    email(schemaPath.email, {
      message: 'auth.recover.validation.emailInvalid',
    });
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();

    submit(this.recoverForm, async () => {
      this.isSubmitting.set(true);
      try {
        // Local mock submission without API call (RN-02: neutral message)
        await new Promise((resolve) => setTimeout(resolve, 450));
        this.isSubmitted.set(true);
        toast.success(this.transloco.translate('auth.recover.toasts.sentTitle'), {
          description: this.transloco.translate('auth.recover.toasts.sentDescription'),
        });
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }
}
