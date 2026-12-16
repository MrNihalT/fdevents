"use server";
import { isAdmin } from "@/lib/auth";
import { checkSupabaseConnection } from "@/lib/content/connection";
import type { ConnectionStatus } from "@/lib/content/connection-status";

export async function testConnectionAction(): Promise<ConnectionStatus> {
  if (!(await isAdmin())) return { state: "error", message: "Sign in as admin to test the connection." };
  return checkSupabaseConnection();
}
