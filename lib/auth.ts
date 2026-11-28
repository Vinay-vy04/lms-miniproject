import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "college-lms-super-secret-jwt-key-2026";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "INSTRUCTOR";
}

export function signToken(user: SessionUser): string {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): SessionUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as SessionUser;
    return decoded;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Helper to get current session user in Server Components
export function getCurrentUser(): SessionUser | null {
  const cookieStore = cookies();
  const token = cookieStore.get("lms_token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

// Async helper that verifies and resolves the user in database (handles ID or email match across re-seeds)
export async function getAuthenticatedUser(): Promise<SessionUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("lms_token")?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded) return null;

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { id: decoded.id },
          { email: decoded.email },
        ],
      },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!user) return null;
    return user as SessionUser;
  } catch {
    return null;
  }
}

