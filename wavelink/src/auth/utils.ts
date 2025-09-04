"use server";

import { cache } from "react";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "./config";

export const getAuthSession = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session;
});

export async function getSession() {
  return await getAuthSession().then((res) => {
    if (res) {
      return res.session;
    } else {
      return null;
    }
  });
}

export const getUser = cache(async () => {
  const authSession = await getAuthSession();
  const user = authSession?.user;

  if (!user) return null;

  return user;
});

export const requireUser = cache(async () => {
  const user = await getUser();
  if (!user) {
    redirect("/sign-in");
  }
  return;
});
