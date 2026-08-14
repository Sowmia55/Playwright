export interface LoginOptions {
  ssoId: string;
  password?: string;
}

/** UI auth stub — implement when ui/ layer is added. */
export async function login(_options: LoginOptions): Promise<void> {
  throw new Error("login() is not implemented — add ui/support/domain/auth/auth0-login.ts");
}

export function clearAuthStateCache(): void {
  // no-op until UI auth layer exists
}
