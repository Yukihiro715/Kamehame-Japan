import { validNewPassword } from "./password-policy";
import { pick } from "./lang-pick";
import { randomId, type SqlDb } from "@/lib/referral/db";
import { normalizeEmail, validEmail, sha256Hex, SESSION_TTL_MS, bootstrapAdmin, createPasswordSetupLink, type PortalKind, type Principal, type VerifyResult } from "./auth";
import { DEMO_EMAIL } from "./demo-config";
import { sendPortalMail, type PortalMailEnv } from "./mail";

const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
// Match the Workers WebCrypto PBKDF2 iteration ceiling; online attempts are limited below.
export async function passwordHash(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 100000, salt: new TextEncoder().encode(salt) }, key, 256)));
}
async function eligible(db: SqlDb, email: string, kind: PortalKind) {
  if (!validEmail(email) || email === DEMO_EMAIL) return null;
  return db.first<{ id: string; lang: string }>(`SELECT id, lang FROM users u WHERE email = ? AND status != 'disabled' AND EXISTS (SELECT 1 FROM memberships m WHERE m.user_id=u.id AND m.scope_type=? AND m.revoked_at IS NULL)`, [email, kind]);
}
async function allowed(db: SqlDb, purpose: string, key: string, max: number, now: number) {
  const window = Math.floor(now / 900000), bucket = `${purpose}:${window}:${await sha256Hex(key)}`;
  await db.run(`DELETE FROM partner_auth_limits WHERE expires_at <= ?`, [new Date(now).toISOString()]);
  await db.run(`INSERT INTO partner_auth_limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1`, [bucket, new Date((window + 1) * 900000).toISOString()]);
  const r = await db.first<{ attempts: number }>(`SELECT attempts FROM partner_auth_limits WHERE bucket=?`, [bucket]);
  return !!r && r.attempts <= max;
}
export async function requestPassword(db: SqlDb, env: PortalMailEnv, input: { email: unknown; ip: string; origin: string; kind?: PortalKind }, now = Date.now()) {
  const kind = input.kind ?? "hotel";
  const email = normalizeEmail(input.email);
  if (!await allowed(db, "reset-ip", input.ip, 20, now) || !await allowed(db, "reset-email", email, 3, now)) return { ok: true };
  if (kind === "ops") await bootstrapAdmin(db, env, email, now);
  const user = await eligible(db, email, kind);
  if (!user) return { ok: true };
  const url = await createPasswordSetupLink(db, kind, user.id, input.origin, now);
  const en = user.lang === "en" || user.lang === "es";
  await sendPortalMail(env, { to: email, subject: pick(user.lang, "【KAMEHAME JAPAN】パスワードの初回設定・再設定", "[KAMEHAME JAPAN] Set your password", "[KAMEHAME JAPAN] Cree su contraseña"), text: en ? `Set your password using the link below (valid for 30 minutes, one use).\n${url}\nIf you did not request this, ignore this email.` : `以下のリンクからパスワードを設定してください（30分間有効・1回限り）。\n${url}\n心当たりがない場合は、このメールを破棄してください。` });
  return { ok: true };
}
export async function setPassword(db: SqlDb, input: { token: unknown; password: unknown; ip: string; kind?: PortalKind }, now = Date.now()) {
  const kind = input.kind ?? "hotel", prefix = kind === "ops" ? "ops" : "partner";
  if (!await allowed(db, "set", input.ip, 10, now)) return false;
  if (typeof input.token !== "string" || !/^[A-Za-z0-9_-]{44}$/.test(input.token) || !validNewPassword(input.password)) return false;
  const hash = await sha256Hex(input.token), at = new Date(now).toISOString();
  const row = await db.first<{ user_id: string; email: string }>(`SELECT t.user_id,u.email FROM ${prefix}_password_tokens t JOIN users u ON u.id=t.user_id WHERE token_hash=? AND consumed_by IS NULL AND expires_at>?`, [hash, at]);
  if (!row || !await eligible(db, row.email, kind)) return false;
  if(kind === "ops") {
    const provisional=await db.first<{salt:string;password_hash:string}>(`SELECT p.salt,p.password_hash FROM ops_passwords p JOIN ops_password_changes f ON f.user_id=p.user_id WHERE p.user_id=?`,[row.user_id]);
    if(provisional && await passwordHash(input.password,provisional.salt)===provisional.password_hash)return false;
  }
  const salt = hex(crypto.getRandomValues(new Uint8Array(32))), verifier = await passwordHash(input.password, salt), claim = randomId();
  // The batch is atomic. A concurrent or replayed token cannot change credentials or revoke sessions.
  const valid = `SELECT user_id FROM ${prefix}_password_tokens WHERE token_hash=? AND consumed_by IS NULL AND expires_at>?`;
  await db.batch([
    { sql: `INSERT INTO ${prefix}_passwords SELECT user_id,?,?,? FROM ${prefix}_password_tokens WHERE token_hash=? AND consumed_by IS NULL AND expires_at>? ON CONFLICT(user_id) DO UPDATE SET salt=excluded.salt,password_hash=excluded.password_hash,updated_at=excluded.updated_at`, params: [salt, verifier, at, hash, at] },
    ...(kind === "ops" ? [{ sql: `DELETE FROM ops_password_changes WHERE user_id IN (${valid})`, params: [hash, at] }] : []),
    { sql: `UPDATE sessions SET revoked_at=? WHERE kind=? AND user_id IN (${valid})`, params: [at, kind, hash, at] },
    { sql: `UPDATE users SET status='active' WHERE id IN (${valid}) AND status!='disabled'`, params: [hash, at] },
    { sql: `UPDATE ${prefix}_password_tokens SET consumed_by=? WHERE user_id IN (${valid}) AND consumed_by IS NULL`, params: [claim, hash, at] },
  ]);
  return (await db.first<{ consumed_by: string }>(`SELECT consumed_by FROM ${prefix}_password_tokens WHERE token_hash=?`, [hash]))?.consumed_by === claim;
}
export async function passwordLogin(db: SqlDb, input: { email: unknown; password: unknown; ip: string; kind?: PortalKind }, now = Date.now()): Promise<VerifyResult> {
  const kind = input.kind ?? "hotel", prefix = kind === "ops" ? "ops" : "partner";
  const email = normalizeEmail(input.email);
  if (!await allowed(db, "login-ip", input.ip, 30, now) || !await allowed(db, "login-email", email, 10, now)) return { ok: false, error: "locked" };
  if (typeof input.password !== "string" || !input.password || input.password.length > 128) return { ok: false, error: "invalid" };
  const user = await eligible(db, email, kind);
  const c = user ? await db.first<{ salt: string; password_hash: string }>(`SELECT salt,password_hash FROM ${prefix}_passwords WHERE user_id=?`, [user.id]) : null;
  const candidate = await passwordHash(input.password, c?.salt ?? "missing-account-salt");
  let difference = 0;
  const expected = c?.password_hash ?? "0".repeat(64);
  for (let i = 0; i < 64; i++) difference |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
  if (!user || !c || difference) return { ok: false, error: "invalid" };
  if (kind === "ops") {
    const pending = await db.first<{ expires_at: string }>(`SELECT expires_at FROM ops_password_changes WHERE user_id=?`, [user.id]);
    if (pending && Date.parse(pending.expires_at) <= now) return { ok: false, error: "invalid" };
  }
  const token = randomId() + randomId(), at = new Date(now).toISOString(), expiresAt = new Date(now + SESSION_TTL_MS[kind]).toISOString();
  const session = await db.run(`INSERT INTO sessions (id,user_id,kind,created_at,expires_at,last_seen_at) SELECT ?,u.id,?,?,?,? FROM users u JOIN ${prefix}_passwords c ON c.user_id=u.id WHERE u.id=? AND u.status!='disabled' AND c.password_hash=?`, [await sha256Hex(token), kind, at, expiresAt, at, user.id, c.password_hash]);
  if(session.changes===1)await db.run(`UPDATE users SET last_login_at=? WHERE id=?`,[at,user.id]);
  return session.changes === 1 ? { ok: true, token, expiresAt } : { ok: false, error: "invalid" };
}

/** Only the master-authorized API calls this. The plaintext is returned once, never logged or stored. */
export async function provisionPassword(db: SqlDb, userId: string, now = Date.now()) {
  const password = randomId() + "aA9!", salt = hex(crypto.getRandomValues(new Uint8Array(32)));
  const verifier = await passwordHash(password, salt), at = new Date(now).toISOString();
  const expiresAt = new Date(now + 72 * 3600000).toISOString();
  await db.batch([
    {sql:`INSERT INTO ops_passwords VALUES (?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET salt=excluded.salt,password_hash=excluded.password_hash,updated_at=excluded.updated_at`,params:[userId,salt,verifier,at]},
    {sql:`INSERT INTO ops_password_changes VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET expires_at=excluded.expires_at`,params:[userId,expiresAt]},
    {sql:`UPDATE sessions SET revoked_at=? WHERE user_id=? AND kind='ops'`,params:[at,userId]},
    {sql:`UPDATE ops_password_tokens SET consumed_by='provisioned' WHERE user_id=? AND consumed_by IS NULL`,params:[userId]},
  ]);
  return { temporaryPassword: password, expiresAt };
}
export async function changeInitialPassword(db: SqlDb, p: Principal, input: {password:unknown; currentPassword:unknown}, ip: string, now = Date.now()) {
  if (!await allowed(db,"initial-change",ip,10,now)) return false;
  if(!validNewPassword(input.password) || typeof input.currentPassword!=="string" || input.currentPassword.length>128 || input.password===input.currentPassword) return false;
  const row=await db.first<{salt:string;password_hash:string}>(`SELECT c.salt,c.password_hash FROM ops_passwords c JOIN ops_password_changes f ON f.user_id=c.user_id WHERE c.user_id=? AND f.expires_at>?`,[p.userId,new Date(now).toISOString()]);
  if(!row || await passwordHash(input.currentPassword,row.salt)!==row.password_hash) return false;
  const salt=hex(crypto.getRandomValues(new Uint8Array(32))), verifier=await passwordHash(input.password,salt),at=new Date(now).toISOString();
  // A competing reset/provision must not be cleared by this operation.
  await db.batch([
    {sql:`UPDATE ops_passwords SET salt=?,password_hash=?,updated_at=? WHERE user_id=? AND password_hash=?`,params:[salt,verifier,at,p.userId,row.password_hash]},
    {sql:`DELETE FROM ops_password_changes WHERE user_id=? AND EXISTS (SELECT 1 FROM ops_passwords WHERE user_id=? AND password_hash=?)`,params:[p.userId,p.userId,verifier]},
    {sql:`UPDATE sessions SET revoked_at=? WHERE kind='ops' AND user_id=? AND EXISTS (SELECT 1 FROM ops_passwords WHERE user_id=? AND password_hash=?)`,params:[at,p.userId,p.userId,verifier]},
    {sql:`UPDATE users SET status='active' WHERE id=? AND status!='disabled' AND EXISTS (SELECT 1 FROM ops_passwords WHERE user_id=? AND password_hash=?)`,params:[p.userId,p.userId,verifier]},
  ]);
  return (await db.first<{password_hash:string}>(`SELECT password_hash FROM ops_passwords WHERE user_id=?`,[p.userId]))?.password_hash===verifier;
}

export async function changePartnerPassword(db: SqlDb, principal: Principal, current: unknown, next: unknown, ip: string, now = Date.now()) {
  if (principal.kind !== "hotel" || principal.demo || principal.email === DEMO_EMAIL) return false;
  if (!await allowed(db, "partner-change-user", principal.userId, 6, now) || !await allowed(db, "partner-change-ip", ip, 30, now)) return false;
  if (!validNewPassword(next) || typeof current !== "string" || !current.length || current.length > 128 || current === next) return false;
  const row = await db.first<{ salt: string; password_hash: string }>("SELECT salt,password_hash FROM partner_passwords WHERE user_id=?", [principal.userId]);
  if (!row) return false;
  const candidate = await passwordHash(current, row.salt);
  let difference = candidate.length ^ row.password_hash.length;
  for (let i = 0; i < candidate.length; i++) difference |= candidate.charCodeAt(i) ^ row.password_hash.charCodeAt(i);
  if (difference) return false;

  const salt = hex(crypto.getRandomValues(new Uint8Array(32))), verifier = await passwordHash(next, salt);
  const at = new Date(now).toISOString(), id = principal.userId;
  const updated = "EXISTS (SELECT 1 FROM partner_passwords WHERE user_id=? AND password_hash=?)";
  await db.batch([
    { sql: `UPDATE partner_passwords SET salt=?, password_hash=?, updated_at=? WHERE user_id=? AND password_hash=?
      AND EXISTS (SELECT 1 FROM sessions WHERE id=? AND user_id=? AND kind='hotel' AND revoked_at IS NULL AND expires_at>?)`,
      params: [salt, verifier, at, id, row.password_hash, principal.sessionId, id, at] },
    { sql: `UPDATE sessions SET revoked_at=? WHERE user_id=? AND kind='hotel' AND revoked_at IS NULL AND ${updated}`, params: [at,id,id,verifier] },
    { sql: `UPDATE partner_password_tokens SET consumed_by='password-changed' WHERE user_id=? AND consumed_by IS NULL AND ${updated}`, params: [id,id,verifier] },
  ]);
  return !!await db.first("SELECT 1 FROM partner_passwords WHERE user_id=? AND password_hash=?", [id,verifier]);
}
