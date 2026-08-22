"use server";
import { cookies } from "next/headers";

export async function setAuthCookies(token, role) {
  const cookieStore = await cookies();

  cookieStore.set("access_token", token, {
    httpOnly: true, // کدهای جاوااسکریپت به آن دسترسی ندارند (ضد هک)
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24, // ۱ روز اعتبار
    path: "/",
  });

  cookieStore.set("user_role", role, {
    httpOnly: false,
    path: "/",
  });
}
