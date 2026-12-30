import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="flex min-h-svh w-full items-center justify-center bg-[#f4f8fa] p-6 md:p-12">
      <router-outlet />
    </main>
  `,
})
export class AuthLayout {}
