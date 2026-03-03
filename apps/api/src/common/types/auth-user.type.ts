export interface AuthUser {
  userId: string;
}

export interface AuthenticatedRequest {
  user: AuthUser;
  headers: Record<string, string | string[] | undefined>;
}
