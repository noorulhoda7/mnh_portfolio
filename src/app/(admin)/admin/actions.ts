"use server";

import { redirect } from "next/navigation";
import {
  establishSession,
  requireLocalAdminConfig,
  revokeSession,
  sameOrigin,
} from "@/features/cms/local-auth";

export async function login(fields: FormData) {
  const config = requireLocalAdminConfig();
  if (!(await sameOrigin(config))) redirect("/admin/login?error=1");
  let success = false;
  try {
    success = await establishSession(config, fields);
  } catch {
    // Return the same response for unavailable auth storage and rejected credentials.
  }
  redirect(success ? "/admin" : "/admin/login?error=1");
}

export async function logout() {
  const config = requireLocalAdminConfig();
  if (!(await sameOrigin(config))) redirect("/admin");
  await revokeSession(config, false);
  redirect("/admin/login");
}

export async function revokeAllSessions() {
  const config = requireLocalAdminConfig();
  if (!(await sameOrigin(config))) redirect("/admin/security");
  await revokeSession(config, true);
  redirect("/admin/login");
}
