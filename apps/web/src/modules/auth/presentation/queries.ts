import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Result } from "@/shared/kernel/result";
import type { AuthUseCases } from "../application/use-cases";
import type { Registration, SignInInput } from "../domain/credentials";
import type { AuthError } from "../domain/errors";
import { useAuth } from "./auth-context";

export const authKeys = { me: ["me"] as const };

/** TanStack Query expects failures to be thrown; use cases return them. This is the bridge. */
async function unwrap<T>(pending: Promise<Result<T, AuthError>>): Promise<T> {
  const result = await pending;
  if (!result.ok) throw result.error;
  return result.value;
}

export const meQueryOptions = (auth: AuthUseCases) =>
  queryOptions({
    queryKey: authKeys.me,
    queryFn: () => unwrap(auth.currentProfile()),
    staleTime: 5 * 60_000,
  });

export function useSignIn() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  return useMutation<void, AuthError, SignInInput>({
    mutationFn: (input) => unwrap(auth.signIn(input)),
    onSuccess: () => queryClient.removeQueries({ queryKey: authKeys.me }),
  });
}

export function useRegister() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  return useMutation<void, AuthError, Registration>({
    mutationFn: (input) => unwrap(auth.register(input)),
    onSuccess: () => queryClient.removeQueries({ queryKey: authKeys.me }),
  });
}

/** Logout is client-only: forget the tokens and every cached answer that belonged to this person. */
export function useSignOut() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  return () => {
    auth.signOut();
    queryClient.clear();
  };
}
