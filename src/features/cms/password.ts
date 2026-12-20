import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const parameters = { N: 65536, r: 8, p: 2, maxmem: 96 * 1024 * 1024 };
const missingHash = "scrypt:" + "0".repeat(32) + ":" + "0".repeat(64);
export const ownerEmail = z
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
export const ownerPassword = z.string().min(16).max(128);

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 32, parameters, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(ownerPassword.parse(password), salt);
  return "scrypt:" + salt.toString("hex") + ":" + key.toString("hex");
}

export async function verifyPassword(
  password: string,
  hash: string | null | undefined,
) {
  const validHash = !!hash && /^scrypt:[0-9a-f]{32}:[0-9a-f]{64}$/.test(hash);
  const [, salt, key] = (validHash ? hash : missingHash).split(":");
  const submitted = await derive(password, Buffer.from(salt, "hex"));
  return timingSafeEqual(submitted, Buffer.from(key, "hex")) && validHash;
}
