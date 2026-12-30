import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { Auth } from '../../core/auth/auth';

@Component({
  selector: 'app-login',
  imports: [
    FormField,
    RouterLink,
    TranslocoDirective,
    NgIcon,
    HlmCardImports,
    HlmCheckboxImports,
    HlmFieldImports,
    HlmInputImports,
    HlmInputGroupImports,
    HlmButtonImports,
    HlmAlertImports,
    HlmSpinnerImports,
  ],
  providers: [
    provideIcons({
      lucideEye,
      lucideEyeOff,
      lucideCircleAlert,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex w-full justify-center' },
  template: `
    <ng-container *transloco="let t">
      @if (isSubmitting()) {
        <!-- 02.5 · Cargando Acceso -->
        <div class="flex w-full max-w-[450px] flex-col items-center justify-center gap-4 p-10 text-center">
          <img
            src="triage-icon.png"
            [alt]="t('brand.logoAlt')"
            class="size-16 rounded-[10px] object-contain"
          />
          <h1 class="text-[32px] font-medium leading-normal text-[#112236]">
            {{ t('auth.login.loading.title') }}
          </h1>
          <hlm-spinner
            class="text-[28px] text-[#112236]"
            [attr.aria-label]="t('auth.login.loading.spinnerAria')"
          />
          <p class="text-[15px] text-[#5f768c]">
            {{ t('auth.login.loading.subtitle') }}
          </p>
        </div>
      } @else {
        <!-- 02.1 · Iniciar Sesión / 02.2 · Errores y Expirada -->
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

            <h1 class="text-[22px] font-medium leading-normal text-[#112236]">
              {{ t('auth.login.title') }}
            </h1>

            <p class="w-full text-[13px] leading-normal text-[#5f768c]">
              {{ t('auth.login.subtitle') }}
            </p>
          </div>

          <form
            class="flex flex-col gap-4"
            novalidate
            (submit)="onSubmit($event)"
          >
            @if (authError()) {
              <hlm-alert
                variant="destructive"
                class="gap-3 rounded-[8px] border-destructive/50 bg-white p-4"
              >
                <ng-icon name="lucideCircleAlert" class="mt-0.5 size-4" />
                <h2 hlmAlertTitle class="text-sm font-medium leading-6">
                  {{ t('auth.login.error.title') }}
                </h2>
                <p hlmAlertDescription class="text-xs leading-5">
                  {{ t('auth.login.error.description') }}
                </p>
              </hlm-alert>
            }

            <hlm-field-group class="gap-4">
              <hlm-field class="gap-2">
                <label
                  hlmFieldLabel
                  for="login-username"
                  class="text-sm font-medium leading-5"
                  [class]="authError() ? 'text-destructive' : 'text-[#020617]'"
                >
                  {{ t('auth.login.usernameLabel') }}
                </label>
                <input
                  id="login-username"
                  hlmInput
                  type="text"
                  autocomplete="username"
                  [placeholder]="t('auth.login.usernamePlaceholder')"
                  class="h-10 rounded-[6px] border-[#e2e8f0] bg-white px-3 py-2.5 text-sm placeholder:text-[#64748b] md:text-sm"
                  [formField]="loginForm.username"
                />
                <hlm-field-error
                  [forceShow]="
                    loginForm.username().touched() &&
                    loginForm.username().errors().length > 0
                  "
                >
                  @if (loginForm.username().errors()[0]?.message; as errorKey) {
                    {{ t(errorKey) }}
                  }
                </hlm-field-error>
              </hlm-field>

              <hlm-field class="gap-2">
                <label
                  hlmFieldLabel
                  for="login-password"
                  class="text-sm font-medium leading-5"
                  [class]="authError() ? 'text-destructive' : 'text-[#020617]'"
                >
                  {{ t('auth.login.passwordLabel') }}
                </label>
                <hlm-input-group class="h-10 rounded-[6px] border-[#e2e8f0] bg-white">
                  <input
                    id="login-password"
                    hlmInputGroupInput
                    [type]="showPassword() ? 'text' : 'password'"
                    autocomplete="current-password"
                    [placeholder]="t('auth.login.passwordPlaceholder')"
                    class="h-full px-3 py-2.5 text-sm placeholder:text-[#64748b] md:text-sm"
                    [formField]="loginForm.password"
                  />
                  <hlm-input-group-addon align="inline-end" class="pe-2">
                    <button
                      hlmInputGroupButton
                      size="icon-sm"
                      class="text-[#64748b] hover:text-[#020617]"
                      [attr.aria-label]="
                        showPassword()
                          ? t('auth.login.hidePasswordAria')
                          : t('auth.login.showPasswordAria')
                      "
                      (click)="togglePasswordVisibility()"
                    >
                      <ng-icon
                        [name]="showPassword() ? 'lucideEyeOff' : 'lucideEye'"
                      />
                    </button>
                  </hlm-input-group-addon>
                </hlm-input-group>
                <hlm-field-error
                  [forceShow]="
                    loginForm.password().touched() &&
                    loginForm.password().errors().length > 0
                  "
                >
                  @if (loginForm.password().errors()[0]?.message; as errorKey) {
                    {{ t(errorKey) }}
                  }
                </hlm-field-error>
              </hlm-field>
            </hlm-field-group>

            <div class="flex items-start gap-2">
              <hlm-checkbox
                inputId="login-remember"
                class="mt-0.5 border-[#0f172a] data-checked:bg-[#0f172a] data-checked:border-[#0f172a]"
                [checked]="rememberSession()"
                (checkedChange)="rememberSession.set($event)"
              />
              <div class="flex flex-1 flex-col gap-1">
                <label
                  for="login-remember"
                  class="cursor-pointer text-sm font-medium leading-none text-[#020617]"
                >
                  {{ t('auth.login.rememberLabel') }}
                </label>
                <p class="text-sm leading-5 text-[#64748b]">
                  {{ t('auth.login.rememberDescription') }}
                </p>
              </div>
            </div>

            <button
              hlmBtn
              type="submit"
              class="h-10 w-full rounded-[6px] bg-[#0f172a] px-3 py-2 text-sm font-medium text-[#f8fafc] hover:bg-[#0f172a]/90"
            >
              {{ t('auth.login.submit') }}
            </button>

            <div class="flex justify-center">
              <a
                hlmBtn
                variant="link"
                routerLink="/recover-access"
                class="h-auto p-0 text-sm font-medium text-[#020617]"
              >
                {{ t('auth.login.forgotPassword') }}
              </a>
            </div>
          </form>
        </hlm-card>
      }
    </ng-container>
  `,
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  protected readonly showPassword = signal(false);
  protected readonly rememberSession = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly authError = signal(false);

  protected readonly loginModel = signal({
    username: '',
    password: '',
  });

  protected readonly loginForm = form(this.loginModel, (schemaPath) => {
    required(schemaPath.username, { message: 'auth.login.validation.usernameRequired' });
    required(schemaPath.password, { message: 'auth.login.validation.passwordRequired' });
  });

  protected togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.authError.set(false);

    submit(this.loginForm, async () => {
      this.isSubmitting.set(true);
      try {
        const { username, password } = this.loginModel();
        const isValid = await this.auth.login(
          username,
          password,
          this.rememberSession(),
        );

        if (isValid) {
          toast.success(this.transloco.translate('auth.login.toasts.successTitle'), {
            description: this.transloco.translate('auth.login.toasts.successDescription', {
              name: username.trim(),
            }),
          });
          await this.router.navigateByUrl('/home');
          return;
        }

        // EX-02: keep username/folio and clear password
        this.loginModel.update((model) => ({ ...model, password: '' }));
        this.authError.set(true);
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }
}
