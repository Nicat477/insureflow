import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validateSupplement, trustedSourceUrl } from './copilot-kb-v9.mjs';
const table = 'insureflow_private.copilot_knowledge_v1';
const dims = 256;
const stop = new Set('ne nedir nece ucun haqqinda olan et bu bir men mene what is are how the a an of for to my about explain tell me in and does что такое как мне для по о мой мои это'.split(' '));
const generic = new Set(['sigorta','insurance','страхование','страхования','страховка']);
export const normalize = s => s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const tokens = s => [...new Set(normalize(s).split(' ').filter(t => t.length >= 2 && !stop.has(t)))];
export function queryTerms(q) { const all = tokens(q); const specific = all.filter(t => !generic.has(t)); return specific.length ? specific : all; }
// Feature hashing, NOT a learned semantic embedding. Same algorithm for documents and queries.
export function vector(terms) {
  const v = Array(dims).fill(0);
  for (const term of new Set(terms)) { const h = createHash('sha256').update(term).digest(); v[h.readUInt32BE(0) % dims] += 1; }
  const norm = Math.hypot(...v); return v.map(x => norm ? x/norm : 0);
}
const literal = terms => JSON.stringify(vector(terms));
export function validQuery(q) { return typeof q === 'string' && q.trim().length > 0 && q.length <= 800; }
const baseCatalog = JSON.parse(readFileSync(new URL('./copilot-knowledge.json', import.meta.url),'utf8'));
const supplement = validateSupplement(JSON.parse(readFileSync(new URL('./copilot-knowledge-v9.json', import.meta.url),'utf8')), baseCatalog);
export const indexCatalog = [...baseCatalog,...supplement];
const corrections = {"documents": {"az": "Policies bölməsində uyğun demo müqavilələri PDF kimi yükləmək mümkündür. Lokal AI aktiv olduqda Copilot uydurma PDF və şəkilləri analiz edir. Bunlar hüquqi qüvvəyə malik sığorta sənədləri deyil.", "en": "Eligible demo policies can be downloaded as PDFs in Policies. With local AI enabled, Copilot analyzes fictional PDF and image samples. These are not valid insurance certificates.", "ru": "Демо-полисы можно скачать в разделе Policies. При включённом локальном ИИ Copilot анализирует вымышленные PDF и изображения. Это не действительные страховые документы."}, "privacy": {"az": "InsureFlow hesab məlumatlarını təsdiqlənmiş hesab üzrə ayırır. Copilot söhbətləri səhifənin yaddaşında, hazırlanmış demo sənəd kontekstini məhdud müddət lokal server yaddaşında saxlayır. Real şəxsi məlumat daxil etmə.", "en": "InsureFlow separates workspace records using verified accounts. Conversations are kept in page memory and prepared demo document context is held temporarily in local server memory. Do not enter real personal information.", "ru": "InsureFlow разделяет данные по проверенным аккаунтам. Диалоги хранятся в памяти страницы, контекст демо-документа временно — в памяти локального сервера. Не вводите реальные личные данные."}};
export const correctKnowledgeEntry = entry => Object.hasOwn(corrections,entry.id) ? {...entry,text:corrections[entry.id]} : entry;
const v91Notes = {"deductible": {"az": "Franşiza müqavilə şərtlərinə görə zərərin sığortalının üzərində qalan hissəsi və ya ödəniş üçün həddir. Tədris nümunəsi: şərtsiz franşizada 1 000 AZN təmin olunan zərərdən 200 AZN çıxılır, ödəniş 800 AZN olur. Şərtli franşizada zərər müqavilədəki həddi aşmadıqda ödəniş verilmir, həddi aşdıqda isə franşiza çıxılmadan təmin olunan zərər ödənilə bilər (eyni nümunədə 1 000 AZN). Sabit məbləğ və faizlə müəyyən edilən franşizalar da mövcuddur. Real ödəniş müqavilə şərtlərindən, limitlərdən və istisnalardan asılıdır.", "en": "A deductible is the part of a loss retained by the insured or a threshold for payment under the contract. Educational example: with an unconditional deductible of AZN 200 and a covered loss of AZN 1,000, payment is AZN 800. With a conditional deductible (franchise), losses at or below the threshold are not paid; above it, the covered loss may be paid without deducting the threshold (AZN 1,000 in this example). Deductibles may be fixed amounts or percentages. Actual payments depend on policy terms, limits and exclusions.", "ru": "Франшиза — часть убытка за счёт страхователя или порог выплаты по договору. Учебный пример: при безусловной франшизе 200 AZN и покрываемом убытке 1 000 AZN выплата равна 800 AZN. При условной франшизе убыток на уровне порога или ниже не оплачивается; выше порога покрываемый убыток может возмещаться без вычета франшизы (1 000 AZN в примере). Франшиза может задаваться суммой или процентом. Реальная выплата зависит от условий, лимитов и исключений."}, "v9-loss-ratio": {"az": "Zərərlilik əmsalı = (yaranmış sığorta zərərləri / qazanılmış sığorta haqları) × 100%. Məsələn, eyni dövrdə 60 000 AZN yaranmış zərər və 100 000 AZN qazanılmış sığorta haqqı varsa, əmsal 60%-dir. Yaranmış zərərlər təkcə ödənilmiş zərərlərdən ibarət olmaya bilər. Müqayisədə eyni dövr və mühasibat bazasından istifadə edilməlidir.", "en": "Loss ratio = (incurred insurance losses / earned premiums) × 100%. For example, AZN 60,000 of incurred losses and AZN 100,000 of earned premiums for the same period give a 60% loss ratio. Incurred losses may include more than paid claims. Use a consistent period and accounting basis.", "ru": "Коэффициент убыточности = (понесённые страховые убытки / заработанная премия) × 100%. Например, 60 000 AZN убытков при 100 000 AZN заработанной премии за тот же период дают 60%. Понесённые убытки могут включать не только выплаченные суммы. Сравнивайте одинаковые периоды и методы учёта."}, "v9-ibnr": {"az": "IBNR baş vermiş, lakin hesabat tarixində sığortaçıya hələ bildirilməmiş zərərlər üzrə ehtiyatın qiymətləndirilməsidir. Təkrarsığorta ilə əlaqəsi: sığortaçı ümumi IBNR ehtiyatını qiymətləndirir və müqavilə ilə əhatə olunan hissə üzrə təkrarsığortaçıdan gözlənilən bərpanı ayrıca qiymətləndirə bilər. Tədris nümunəsi: ümumi IBNR 100 000 AZN, gözlənilən təkrarsığorta bərpası 30 000 AZN olarsa, sadələşdirilmiş xalis məruzqalma 70 000 AZN-dir. Faktiki məbləğ müqavilə, limitlər və uçot qaydalarından asılıdır; bu, avtomatik 30% bərpa demək deyil.", "en": "IBNR estimates reserves for losses already incurred but not reported by the reporting date. Relationship to reinsurance: the insurer estimates gross IBNR and may separately estimate expected recoveries for the portion covered by reinsurance contracts. Educational example: gross IBNR of AZN 100,000 and expected reinsurance recoveries of AZN 30,000 imply a simplified net exposure of AZN 70,000. Actual amounts depend on contracts, limits and accounting rules; a 30% recovery is not automatic.", "ru": "IBNR — оценка резерва по убыткам, которые уже произошли, но ещё не заявлены на отчётную дату. Связь с перестрахованием: страховщик оценивает валовой IBNR и может отдельно оценить ожидаемые возмещения по части, покрытой договорами перестрахования. Учебный пример: валовой IBNR 100 000 AZN и ожидаемое возмещение 30 000 AZN дают упрощённую чистую величину 70 000 AZN. Фактические суммы зависят от договоров, лимитов и правил учёта; возмещение 30% не является автоматическим."}, "v9-subrogation": {"az": "Subroqasiya müəyyən şərtlər daxilində sığortaçının ödəniş etdikdən sonra zərərə görə məsul tərəfə qarşı tələb hüququndan istifadə etməsidir. Faydası: uğurlu bərpa sığortaçının daşıdığı xalis zərəri azalda və zərərə görə məsul tərəfdən kompensasiya alınmasına imkan verə bilər. Tədris nümunəsi: sığortaçı 1 000 AZN ödəyib məsul tərəfdən 600 AZN bərpa edərsə, əlavə xərclər nəzərə alınmadan xalis zərər 400 AZN olar. Bərpa zəmanətli deyil; hüquqi və müqavilə şərtləri, xərclər və mümkün məhdudiyyətlər nəzərə alınmalıdır.", "en": "Subrogation may allow an insurer that paid a loss to pursue a responsible third party. Benefit: successful recovery may reduce the net loss borne by the insurer and enable recovery from the responsible party. Educational example: an insurer pays AZN 1,000 and recovers AZN 600 from the responsible party, leaving a net loss of AZN 400 before additional expenses. Recovery is not guaranteed and depends on applicable law, contract terms, expenses and limitations.", "ru": "Суброгация может позволить страховщику после выплаты предъявить требование ответственному лицу. Польза: успешное возмещение может уменьшить чистый убыток страховщика и позволить взыскать средства с ответственного лица. Учебный пример: страховщик выплатил 1 000 AZN и взыскал 600 AZN, поэтому чистый убыток до дополнительных расходов составил 400 AZN. Взыскание не гарантировано и зависит от закона, договора, расходов и ограничений."}};
export const catalog = indexCatalog.map(correctKnowledgeEntry).map(e=>Object.hasOwn(v91Notes,e.id)?{...e,text:v91Notes[e.id],...(e.id==='deductible'?{terms:"franşiza fransiza deductible excess франшиза şərtli şərtsiz sertli sertsiz conditional unconditional условная безусловная"}:{})}:e);
export function prepare(entry) {
  if (!entry || !/^[a-z0-9-]{1,80}$/.test(entry.id) || !['general','app','official'].includes(entry.source) || typeof entry.terms !== 'string') throw Error('Invalid KB entry');
  for (const key of ['az','en','ru']) if (typeof entry.title?.[key] !== 'string' || !entry.title[key] || typeof entry.text?.[key] !== 'string' || !entry.text[key]) throw Error('Missing translation');
  if (entry.url && !trustedSourceUrl(entry.url)) throw Error('Invalid source URL');
  if (entry.source === 'official' && !entry.url) throw Error('Missing source URL');
  const terms = tokens(entry.terms + ' ' + Object.values(entry.title).join(' '));
  const phrases = Object.values(entry.title).map(normalize).filter(t=>t.includes(' '));
  return {entry, terms, phrases, embedding:literal(terms)};
}
async function vectorSchema(db) {
  const {rows} = await db.query("SELECT n.nspname AS schema FROM pg_extension e JOIN pg_namespace n ON n.oid=e.extnamespace WHERE e.extname='vector'");
  const schema = rows[0]?.schema;
  if (typeof schema !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(schema)) throw Error('pgvector not available; enable vector in Supabase Extensions.');
  return '"'+schema+'"';
}
export function makeCopilotStore(pool) {
  return {
    async initCopilot() {
      const docs = catalog.map(prepare);
      if (new Set(docs.map(x=>x.entry.id)).size !== docs.length) throw Error('Duplicate topic IDs');
      const c = await pool.connect(); let broken = false;
      try {
        await c.query('BEGIN');
        await c.query("SET LOCAL lock_timeout = '5s'");
        await c.query('CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions');
        const s = await vectorSchema(c);
        await c.query('CREATE SCHEMA IF NOT EXISTS insureflow_private');
        await c.query(`CREATE TABLE IF NOT EXISTS ${table} (id text PRIMARY KEY, entry jsonb NOT NULL, terms text[] NOT NULL, phrases text[] NOT NULL, embedding ${s}.vector(${dims}) NOT NULL)`);
        await c.query(`REVOKE ALL ON TABLE ${table} FROM PUBLIC, anon, authenticated`);
        await c.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
        // Only the public educational catalog is written. No account tables are touched.
        for (const {entry,terms,phrases,embedding} of docs) await c.query(`INSERT INTO ${table} (id,entry,terms,phrases,embedding) VALUES ($1,$2::jsonb,$3::text[],$4::text[],$5::${s}.vector) ON CONFLICT (id) DO UPDATE SET entry=EXCLUDED.entry,terms=EXCLUDED.terms,phrases=EXCLUDED.phrases,embedding=EXCLUDED.embedding`,[entry.id,JSON.stringify(entry),terms,phrases,embedding]);
        const {rows} = await c.query(`SELECT count(*)::int AS count FROM ${table}`);
        await c.query('COMMIT'); return rows[0].count;
      } catch(e) { try{await c.query('ROLLBACK')}catch{broken=true} throw e; } finally {c.release(broken);}
    },
    async searchCopilot(q) {
      if (!validQuery(q)) throw Error('Invalid query');
      const terms = queryTerms(q);
      if (!terms.length) return [];
      const s = await vectorSchema(pool);
      // Lexical confidence gate prevents vector collisions from fabricating matches.
      // Cosine similarity breaks close lexical ties. Exact scan is sufficient at 42 topics.
      const sql = `WITH scored AS (
        SELECT entry, id,
          (SELECT coalesce(sum(CASE WHEN x=ANY(k.terms) THEN 3 WHEN length(x)>=4 AND EXISTS(SELECT 1 FROM unnest(k.terms) AS t(word) WHERE length(word)>=4 AND (starts_with(x,word) OR starts_with(word,x))) THEN 1.5 ELSE 0 END),0) FROM unnest($1::text[]) AS q(x)) +
          CASE WHEN (id<>'insurance' OR $4::boolean) AND EXISTS(SELECT 1 FROM unnest(k.phrases) AS p(phrase) WHERE strpos($2,phrase)>0) THEN 5 ELSE 0 END AS lexical,
          1-(embedding OPERATOR(${s}.<=>) $3::${s}.vector) AS similarity
        FROM ${table} k
      ) SELECT entry FROM scored WHERE lexical>=3 ORDER BY lexical DESC, similarity DESC, id LIMIT 3`;
      const {rows} = await pool.query(sql,[terms,normalize(q),literal(terms),terms.every(t=>generic.has(t))]);
      // Read canonical, reviewed text from the installed corpus, not stale database copies.
      const byId=new Map(catalog.map(e=>[e.id,e]));
      return rows.map(r=>byId.get(r.entry?.id)).filter(Boolean);
    },
  };
}
