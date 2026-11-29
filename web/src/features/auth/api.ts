import { z } from "zod";
import {
  userSummarySchema,
  type GoogleCredential,
  type LoginInput,
  type SignUpInput,
  type UserSummary,
} from "@/contracts/auth";
import { request, requestMaybe } from "@/lib/http";

export function login(input: LoginInput): Promise<UserSummary> {
  return request(
    { method: "POST", url: "/api/auth/login", data: input },
    userSummarySchema,
  );
}

export function register(input: SignUpInput): Promise<UserSummary> {
  return request(
    { method: "POST", url: "/api/auth/register", data: input },
    userSummarySchema,
  );
}

/** Entra ou cria a conta: o backend decide pelo ID token do Google. */
export function loginWithGoogle(input: GoogleCredential): Promise<UserSummary> {
  return request(
    { method: "POST", url: "/api/auth/google", data: input },
    userSummarySchema,
  );
}

export function logout(): Promise<unknown> {
  return requestMaybe({ method: "POST", url: "/api/auth/logout" }, z.unknown());
}
