import { randomUUID } from 'node:crypto';
import { validUserId } from './account-auth.mjs';
const table = 'insureflow_private.feedback';
const categories = new Set(['general','design','bug','idea']);
const pages = new Set(['/','/customers','/policies','/calculator','/claims','/applications','/properties','/integrations','/payments','/settings','/about','other']);
export const feedbackSchema = `CREATE TABLE IF NOT EXISTS ${table} (
 id uuid PRIMARY KEY, user_id uuid NOT NULL, request_id uuid NOT NULL,
 rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
 category text NOT NULL CHECK (category IN ('general','design','bug','idea')),
 comment text NOT NULL CHECK (char_length(comment) <= 1000),
 page text NOT NULL CHECK (page IN ('/','/customers','/policies','/calculator','/claims','/applications','/properties','/integrations','/payments','/settings','/about','other')),
 created_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewed')),
 UNIQUE (user_id,request_id)
);`;
export function validateFeedback(value) {
 if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(k => !['requestId','rating','category','comment','page'].includes(k))) return null;
 const {requestId,rating,category,comment,page} = value;
 if (!validUserId(requestId) || !Number.isInteger(rating) || rating < 1 || rating > 5 || !categories.has(category) || typeof comment !== 'string' || comment.length > 1000 || /\u0000/.test(comment) || !pages.has(page)) return null;
 return {requestId,rating,category,comment:comment.trim(),page};
}
export function makeFeedbackStore(pool) {
 async function transaction(fn) {
  const c = await pool.connect(); let broken = false;
  try { await c.query('BEGIN'); await c.query("SET LOCAL lock_timeout = '5s'"); const result = await fn(c); await c.query('COMMIT'); return result; }
  catch(e) { try { await c.query('ROLLBACK'); } catch { broken = true; } throw e; }
  finally { c.release(broken); }
 }
 return {
  initializeFeedback: () => transaction(async c => {
   await c.query('CREATE SCHEMA IF NOT EXISTS insureflow_private');
   await c.query('REVOKE ALL ON SCHEMA insureflow_private FROM PUBLIC');
   await c.query(feedbackSchema);
   await c.query(`REVOKE ALL ON TABLE ${table} FROM PUBLIC`);
   await c.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
   await c.query(`CREATE INDEX IF NOT EXISTS feedback_user_created_idx ON ${table} (user_id,created_at DESC)`);
  }),
  saveFeedback(userId, input) {
   const data = validateFeedback(input);
   if (!validUserId(userId) || !data) throw new Error('Invalid feedback');
   return transaction(async c => {
    // Serialize per account across processes; duplicates do not consume the rate limit.
    await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 123))', ['insureflow-feedback:'+userId]);
    const old = (await c.query(`SELECT id,rating,category,comment,page FROM ${table} WHERE user_id=$1 AND request_id=$2`, [userId,data.requestId])).rows[0];
    if (old) return old.rating===data.rating && old.category===data.category && old.comment===data.comment && old.page===data.page ? {kind:'duplicate',id:old.id} : {kind:'conflict'};
    const {rows} = await c.query(`SELECT count(*)::int AS total FROM ${table} WHERE user_id=$1 AND created_at > now() - interval '10 minutes'`, [userId]);
    if (rows[0].total >= 5) return {kind:'limited'};
    const id = randomUUID();
    await c.query(`INSERT INTO ${table} (id,user_id,request_id,rating,category,comment,page) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [id,userId,data.requestId,data.rating,data.category,data.comment,data.page]);
    return {kind:'created',id};
   });
  },
 };
}
