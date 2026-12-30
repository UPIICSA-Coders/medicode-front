export type UserRole = 'admin' | 'receptionist' | 'doctor';

export interface UserSession {
  readonly username: string;
  readonly role: UserRole;
  readonly rememberSession: boolean;
}
