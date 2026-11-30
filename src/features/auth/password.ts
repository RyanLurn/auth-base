import { argon2, randomBytes, timingSafeEqual } from "node:crypto";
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

export async function verifyPassword({
  hash,
  password,
}: {
  hash: string;
  password: string;
}): Promise<boolean> {
  // "$argon2id$v=19$m=..,t=..,p=..$salt$hash" -> ["", "argon2id", "v=19", "m=..", "salt", "hash"]
  const parts = hash.split("$");
  if (
    parts.length !== 6 ||
    parts[1] !== "argon2id" ||
    parts[2] !== `v=${ARGON2_VERSION}` ||
    parts[3] === undefined ||
    parts[4] === undefined ||
    parts[5] === undefined
  ) {
    return false;
  }

  const match = /^m=(\d+),t=(\d+),p=(\d+)$/.exec(parts[3]);
  if (!match) {
    return false;
  }
  const [memory, passes, parallelism] = match.slice(1).map(Number);
  if (
    memory === undefined ||
    passes === undefined ||
    parallelism === undefined
  ) {
    return false;
  }

  const salt = base64StringToBuffer(parts[4]);
  const expected = base64StringToBuffer(parts[5]);

  try {
    const actual = await argon2Async("argon2id", {
      message: preparePassword(password),
      nonce: salt,
      parallelism,
      tagLength: expected.length,
      memory,
      passes,
    });

    return (
      actual.length === expected.length && timingSafeEqual(actual, expected)
    );
  } catch {
    // Malformed/out-of-range params in a stored hash shouldn't crash login
    return false;
  }
}
