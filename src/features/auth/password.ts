import { argon2, randomBytes } from "node:crypto";
import { promisify } from "node:util";

const argon2Async = promisify(argon2);

// OWASP's minimum recommended config: m=19 MiB, t=2, p=1.
// Node's `memory` is in KiB, so 19 MiB = 19456.
const PARAMS = {
  memory: 19456,
  passes: 2,
  parallelism: 1,
  tagLength: 32,
  saltLength: 16,
} as const;

const ARGON2_VERSION = 19; // 0x13

function bufferToBase64String(buf: Buffer) {
  return buf.toString("base64").replace(/=+$/, "");
}
function base64StringToBuffer(s: string) {
  return Buffer.from(s, "base64");
}

function preparePassword(password: string) {
  // Better Auth normalizes passwords with NFKC by default; doing the same
  // keeps behavior consistent for visually identical Unicode input.
  return Buffer.from(password.normalize("NFKC"), "utf8");
}

export async function hashPassword(password: string) {
  const salt = randomBytes(PARAMS.saltLength);

  const hash = await argon2Async("argon2id", {
    message: preparePassword(password),
    nonce: salt,
    parallelism: PARAMS.parallelism,
    tagLength: PARAMS.tagLength,
    memory: PARAMS.memory,
    passes: PARAMS.passes,
  });

  return [
    "",
    "argon2id",
    `v=${ARGON2_VERSION}`,
    `m=${PARAMS.memory},t=${PARAMS.passes},p=${PARAMS.parallelism}`,
    bufferToBase64String(salt),
    bufferToBase64String(hash),
  ].join("$");
}
