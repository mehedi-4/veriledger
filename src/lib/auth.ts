import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getUserById, toPublicUser } from "./db";
import type { PublicUser, UserRole } from "./types";

const SESSION_COOKIE = "veriledger_session";
const SECRET_PATH = path.join(process.cwd(), "data", ".auth-secret");

function getAuthSecret(): Uint8Array {
  if (process.env.AUTH_SECRET) {
    return new TextEncoder().encode(process.env.AUTH_SECRET);
  }
  fs.mkdirSync(path.dirname(SECRET_PATH), { recursive: true });
  if (!fs.existsSync(SECRET_PATH)) {
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(SECRET_PATH, generated, "utf8");
  }
  const raw = fs.readFileSync(SECRET_PATH, "utf8").trim();
  return new TextEncoder().encode(raw);
}

export async function createSessionToken(user: PublicUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    role: user.role,
    email: user.email,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getAuthSecret());
}

export async function setSessionCookie(user: PublicUser) {
  const token = await createSessionToken(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getAuthSecret());
    if (!payload.sub) return null;

    const row = getUserById(payload.sub);
    if (!row) return null;
    return toPublicUser(row);
  } catch {
    return null;
  }
}

export async function requireUser(
  allowedRoles?: UserRole[]
): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
