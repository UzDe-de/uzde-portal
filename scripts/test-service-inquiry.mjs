// Run with Node >=22.15 (test requires native TypeScript stripping and registerHooks).
// No DB, credentials, network or Telegram messages are used.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    // Test the actual server modules without executing the Next.js server-only marker.
    if (specifier === "server-only") {
      return { url: "data:text/javascript,export%20{}", shortCircuit: true };
    }
    if (specifier === "@/lib/db" && context.parentURL?.endsWith("/telegram/bot/handler.ts")) {
      return { url: "data:text/javascript,export%20const%20getDb=()=>globalThis.__serviceInquiryTestDb", shortCircuit: true };
    }
    if (specifier === "./outbox" && context.parentURL?.endsWith("/telegram/bot/handler.ts")) {
      return { url: "data:text/javascript,export%20const%20drainBotOutbox=async()=>{}", shortCircuit: true };
    }
    if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !/\.[cm]?[jt]sx?$/.test(specifier)) {
      const url = new URL(specifier + ".ts", context.parentURL);
      if (existsSync(fileURLToPath(url))) return nextResolve(url.href, context);
    }
    return nextResolve(specifier, context);
  },
});
const previousSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
const previousAdmin = process.env.TELEGRAM_ADMIN_IDS;
process.env.TELEGRAM_WEBHOOK_SECRET = "test-only-service-inquiry-secret";
process.env.TELEGRAM_ADMIN_IDS = "4001";

try {
  const { getServiceCatalog, getServiceCatalogEntry } = await import("../data/professional-service-catalog.ts");
  const { serviceIdFromCommand, parseServiceStart, serviceInquiryLabel } = await import("../lib/services/service-inquiry.ts");
  const { switchTarget, switchCallback, parseSwitchCommand, validSwitch } = await import("../lib/telegram/bot/flow-navigation.ts");
  const { parseBotMessage } = await import("../lib/telegram/bot/types.ts");
  const { inquiryPrompt, beginComposition, saveInquiry, inquiryHistory } = await import("../lib/telegram/bot/inquiries.ts");
  const { lookupServices, readProfessionalInput, isServiceId } = await import("../lib/services/professional-service-model.ts");
  const { listProfessionalServices, getPublishedServiceCatalog, loadServiceLookup, createProfessionalService, updateProfessionalService } = await import("../lib/services/professional-service-repository.ts");
  const seedRows = getServiceCatalog("uz").flatMap(group => group.items.map((item, index) => {
    const de = getServiceCatalog("de").find(g=>g.id===group.id).items.find(i=>i.id===item.id);
    return { id:item.id,category:group.id,status:"published",position:(index+1)*10,revision:1,
      title_uz:item.title,title_de:de.title,description_uz:item.description,description_de:de.description,
      includes_uz:item.includes,includes_de:de.includes,note_uz:item.note??"",note_de:de.note??"" };
  }));
  const lookup = lookupServices(seedRows);
  const items = getServiceCatalog("uz").flatMap(g => g.items);
  assert.equal(items.length, 27);
  let count = 0;
  for (const locale of ["uz", "de"]) {
    for (const item of items) {
      const id = item.id;
      const payload = `svc_${locale}_${id}`;
      const command = `/svc_${id}`;
      assert.ok(Buffer.byteLength(payload) <= 64);
      assert.deepEqual(parseServiceStart(payload,lookup), { id, locale });
      assert.equal(serviceIdFromCommand(command,lookup), id);
      assert.ok(getServiceCatalogEntry(id, locale));
      assert.ok(serviceInquiryLabel(id, locale,lookup).includes(getServiceCatalogEntry(id, locale).title));
      assert.ok(inquiryPrompt("contact", locale,lookup,id).includes(getServiceCatalogEntry(id, locale).title));
      assert.equal(switchTarget(command,undefined,lookup), command);
      const callback = switchCallback(4010, '["a","b"]', command);
      assert.ok(Buffer.byteLength(callback) <= 64);
      const choice = parseSwitchCommand(callback);
      assert.equal(choice.target, command);
      assert.equal(validSwitch(4010, '["a","b"]', choice), true);
      assert.equal(validSwitch(4011, '["a","b"]', choice), false);
      assert.equal(validSwitch(4010, '["a","c"]', choice), false);
      const update = { callback_query: { from: { id: 4010 }, message: { chat: { id: 4010, type: "private" } }, data: callback } };
      assert.equal(parseBotMessage(update).text, callback);
      assert.equal(parseBotMessage({ callback_query: { ...update.callback_query, message: { chat: { id: 6010, type: "group" } } } }), null);
      count++;
    }
  }
  for (const payload of [undefined, "", "svc_de_unknown", "svc_en_web-development", "svc_uz_../web-development", "svc_de_" + "a".repeat(80), "svc_uz_web-development<", "svc_uz_web-development?x=1"]) {
    assert.equal(parseServiceStart(payload,lookup), null);
  }
  assert.equal(switchTarget("/start", "svc_de_unknown",lookup), null);
  assert.equal(switchTarget("/svc_unknown",undefined,lookup), null);
  assert.equal(parseSwitchCommand("/switch_" + "a".repeat(24) + "_svc_unknown").target, "/svc_unknown"); // syntax only; DB admission and signature are checked by handler
  assert.equal(switchTarget("/contact",undefined,lookup), "/contact");
  assert.equal(switchTarget("/question_9",undefined,lookup), "/question_9");
  assert.equal(switchTarget("/admin_inbox",undefined,lookup), null);
  assert.ok(inquiryPrompt("contact", "de",lookup).includes("Leitfaden"));
  assert.ok(inquiryPrompt("talk_question", "de",lookup).includes("Treffen"));
  assert.ok(inquiryPrompt("contact", "de",lookup,"file-server-nas").includes("Passwörter"));
  assert.equal(serviceInquiryLabel("removed-service", "de",lookup), "removed-service");
  console.log(`Validated ${count} service start links and signed flow switches (both languages).`);

  // Exercise the real persistence and notification functions against an in-memory query stub.
  // No PostgreSQL or Telegram API calls.
  const calls = [];
  let composition;
  let stored;
  let notify;
  let rate = 0;
  const client = {
    async query(sql, params = []) {
      calls.push({ sql, params });
      if (sql.startsWith("INSERT INTO telegram_bot_compositions")) {
        composition = { kind: params[1], talk_id: params[2], service_id: params[3] };
        return { rowCount: 1, rows: [] };
      }
      if (sql.includes("COUNT(*)::int AS total")) return { rows: [{ total: rate }] };
      if (sql.startsWith("INSERT INTO telegram_bot_inquiries")) {
        stored = { id: "77", kind: params[1], talk_id: params[2], body: params[3], service_id: params[4], title: null, first_name: "Test", locale: "de", answer_text: null, reviewed_at: null, sent_at: null, failed_at: null };
        return { rows: [{ id: "77" }] };
      }
      if (sql.includes("telegram_user_id=ANY(")) return { rows: [{ chat_id: "4001", locale: "de" }] };
      if (sql.includes("WHERE i.id=$1")) return { rows: [stored] };
      if (sql.startsWith("INSERT INTO telegram_bot_outbox")) {
        notify = params;
        return { rowCount: 1, rows: [] };
      }
      if (sql.startsWith("DELETE FROM telegram_bot_compositions")) {
        composition = undefined;
        return { rowCount: 1, rows: [] };
      }
      if (sql.includes("WHERE i.telegram_user_id=$1")) return { rows: [stored] };
      if (sql.includes("FROM uzde_talks")) return { rowCount: 1, rows: [{ id: "9" }] };
      throw new Error("Unexpected query: " + sql);
    },
  };
  await assert.rejects(() => beginComposition(client, 4010, "contact", null,lookup, "unknown"));
  await assert.rejects(() => beginComposition(client, 4010, "talk_question", "9",lookup, "file-server-nas"));
  await beginComposition(client, 4010, "contact", null,lookup, "file-server-nas");
  assert.equal(composition.service_id, "file-server-nas");
  assert.equal(await saveInquiry(client, 4010, composition, "",lookup), "invalid");
  rate = 10;
  assert.equal(await saveInquiry(client, 4010, composition, "Please help",lookup), "limited");
  assert.equal(stored, undefined);
  rate = 0;
  assert.equal(await saveInquiry(client, 4010, composition, "Dateien zentral verwalten",lookup), "saved");
  assert.equal(composition, undefined);
  assert.equal(stored.service_id, "file-server-nas");
  assert.ok(notify[1].includes("Dateiserver und NAS-Systeme"));
  assert.ok(notify[1].includes("Dateien zentral verwalten"));
  assert.equal(notify[0], "4001");
  assert.ok((await inquiryHistory(client, 4010, "de",lookup)).includes("Dateiserver und NAS-Systeme"));
  assert.equal(calls.at(-1).params[0], 4010);
  await beginComposition(client, 4010, "contact", null,lookup);
  assert.equal(composition.service_id, null);
  assert.equal(await saveInquiry(client, 4010, composition, "General inquiry",lookup), "saved");
  assert.equal(stored.service_id, null);
  await beginComposition(client, 4010, "talk_question", "9",lookup);
  assert.equal(await saveInquiry(client, 4010, composition, "Question",lookup), "saved");
  assert.equal(stored.kind, "talk_question");
  assert.equal(stored.service_id, null);
  console.log("Persistence stub: service ID, admin notification, user history, invalid input, rate limit, general contact and Talks passed.");
  // Simulate the real webhook handler's state transitions with an isolated fake database.
  // Never drain the real outbox or contact a Telegram server.
  delete process.env.TELEGRAM_ADMIN_IDS;
  const { handleBotMessage } = await import("../lib/telegram/bot/handler.ts");
  const seen = new Set();
  const messages = [];
  const saved = [];
  let user;
  let active;
  let version = 0;
  let draft;
  let lookupRows = [...seedRows];
  const handlerClient = {
    release() {},
    async query(sql, params = []) {
      if (["BEGIN", "COMMIT", "ROLLBACK"].includes(sql) || sql.includes("pg_advisory_xact_lock")) return { rows: [] };
      if (sql.startsWith("INSERT INTO telegram_processed_updates")) {
        const first = !seen.has(params[0]);
        seen.add(params[0]);
        return { rowCount: first ? 1 : 0 };
      }
      if (sql.startsWith("SELECT id,category,status,title_uz,title_de FROM uzde_professional_services")) return { rows: lookupRows };
      if (sql.startsWith("INSERT INTO telegram_bot_users")) {
        user ??= { locale: params[1], first_name: params[2], broadcast_opt_in: false };
        return { rows: [user] };
      }
      if (sql.startsWith("SELECT *,xmin::text AS flow_version FROM uzde_talks_drafts")) return { rows: draft ? [draft] : [] };
      if (sql.startsWith("DELETE FROM telegram_bot_compositions") && sql.includes("expires_at")) return { rowCount: 0 };
      if (sql.startsWith("SELECT kind,talk_id,service_id,xmin")) return { rows: active ? [active] : [] };
      if (sql.startsWith("INSERT INTO telegram_bot_compositions")) {
        assert.equal(active, undefined);
        active = { kind: params[1], talk_id: params[2], service_id: params[3], flow_version: String(++version) };
        return { rowCount: 1 };
      }
      if (sql.startsWith("DELETE FROM uzde_talks_drafts")) { draft = undefined; return { rowCount: 1 }; }
      if (sql.startsWith("DELETE FROM telegram_bot_compositions")) { active = undefined; return { rowCount: 1 }; }
      if (sql.includes("COUNT(*)::int AS total")) return { rows: [{ total: 0 }] };
      if (sql.startsWith("INSERT INTO telegram_bot_inquiries")) {
        saved.push({ id: String(saved.length+1), kind: params[1], body: params[3], service_id: params[4] });
        return { rows: [{ id: String(saved.length) }] };
      }
      if (sql.startsWith("INSERT INTO telegram_bot_outbox")) {
        messages.push({ body: params[1], keyboard: params[2] ? JSON.parse(params[2]) : null, parseMode: params[4] });
        return { rowCount: 1 };
      }
      throw new Error("Unexpected bot handler query: " + sql);
    },
  };
  globalThis.__serviceInquiryTestDb = { connect: async () => handlerClient };
  let updateId = 0;
  async function send(text, update = ++updateId) {
    await handleBotMessage({ chat: { id: 4010, type: "private" }, from: { id: 4010, first_name: "Test" }, text }, update);
    return messages.at(-1);
  }
  let msg = await send("/start svc_de_file-server-nas");
  assert.equal(user.locale, "de");
  assert.equal(active.service_id, "file-server-nas");
  assert.ok(msg.body.includes("Dateiserver und NAS-Systeme"));
  assert.equal(msg.parseMode, "HTML");
  msg = await send("/start svc_uz_windows-server");
  assert.equal(user.locale, "de"); // existing account language remains unchanged
  assert.equal(active.service_id, "file-server-nas"); // do not silently discard a draft
  const switchButton = msg.keyboard.inline_keyboard[1][0].callback_data;
  const parsed = parseSwitchCommand(switchButton);
  assert.ok(parsed);
  const tampered = switchButton.replace(parsed.token, (parsed.token[0] === "a" ? "b" : "a") + parsed.token.slice(1));
  await send(tampered);
  assert.equal(active.service_id, "file-server-nas");
  await send(switchButton);
  assert.equal(active.service_id, "windows-server");
  msg = await send("/resume");
  assert.ok(msg.body.includes("Windows Server und Active Directory"));
  await send("Wir brauchen Unterstützung mit Active Directory.");
  assert.equal(saved[0].service_id, "windows-server");
  assert.equal(active, undefined);
  const n = messages.length;
  await send("Wir brauchen Unterstützung mit Active Directory.", updateId);
  assert.equal(messages.length, n);
  assert.equal(saved.length, 1);
  msg = await send("/start svc_de_unknown");
  assert.equal(active, undefined);
  assert.ok(msg.body.includes("nicht gefunden"));
  await send("/contact");
  assert.equal(active.service_id, null);
  await send("/cancel");
  assert.equal(active, undefined);
  draft = { step: 0, flow_version: "talks-123" };
  msg = await send("/start svc_de_file-server-nas");
  assert.ok(draft);
  assert.equal(active, undefined);
  await send(msg.keyboard.inline_keyboard[1][0].callback_data);
  assert.equal(draft, undefined);
  assert.equal(active.service_id, "file-server-nas");
  await send("/cancel");
  assert.equal(saved.length, 1);
  // New admin-created ID is accepted only after publication.
  const newId = "svc-0123456789abcdef0123";
  const newRow = {...seedRows[0],id:newId,status:"draft",title_de:"Neue IT-Dienstleistung"};
  lookupRows.push(newRow);
  assert.ok(isServiceId(newId));
  assert.ok(Buffer.byteLength(switchCallback(4010,'["a","b"]',"/svc_"+newId))<=64);
  msg=await send("/start svc_de_"+newId);
  assert.equal(active,undefined);
  assert.ok(msg.body.includes("nicht gefunden"));
  newRow.status="published";
  await send("/contact");
  msg=await send("/start svc_de_"+newId);
  const pendingSwitch=msg.keyboard.inline_keyboard[1][0].callback_data;
  newRow.status="archived";
  await send(pendingSwitch);
  assert.equal(active.service_id,null);
  await send("/cancel");
  newRow.status="published";
  msg=await send("/start svc_de_"+newId);
  assert.ok(msg.body.includes(newRow.title_de));
  assert.equal(active.service_id,newId);
  newRow.title_de="Aktualisierter Titel";
  newRow.status="archived";
  msg=await send("/resume");
  assert.ok(msg.body.includes(newRow.title_de));
  await send("Bereits begonnene Anfrage");
  assert.equal(saved.at(-1).service_id,newId);
  assert.equal(active,undefined);
  msg=await send("/start svc_de_"+newId);
  assert.ok(msg.body.includes("nicht gefunden"));

  // Admin input, repository publication filter, immutable ID and revision checks.
  const initial = seedRows[0];
  const form = new FormData();
  for (const key of ["category","position","status","title_uz","title_de","description_uz","description_de","includes_uz","includes_de","note_uz","note_de"]) {
    form.set(key,Array.isArray(initial[key])?initial[key].join("\n"):String(initial[key]));
  }
  assert.equal(readProfessionalInput(form,false).status,"draft");
  assert.equal(readProfessionalInput(form,true).status,"published");
  form.set("title_de","");
  assert.equal(readProfessionalInput(form,true),null);
  form.set("title_de",initial.title_de);
  form.set("position","1.5");
  assert.equal(readProfessionalInput(form,true),null);
  form.set("position","10");
  const input = readProfessionalInput(form,true);
  const repoCalls=[];
  let updateCount=1;
  const repoDb={async query(sql,params=[]) {
    repoCalls.push({sql,params});
    if(sql.startsWith("SELECT")) return {rows:sql.includes("WHERE status='published'")?lookupRows.filter(row=>row.status==="published"):lookupRows};
    if(sql.startsWith("INSERT")) return {rowCount:1};
    if(sql.startsWith("UPDATE")) return {rowCount:updateCount};
    throw Error("Unexpected repository query: "+sql);
  }};
  assert.equal((await listProfessionalServices(repoDb)).length,28);
  assert.equal((await getPublishedServiceCatalog(repoDb,"de")).flatMap(g=>g.items).length,27);
  assert.equal((await loadServiceLookup(repoDb)).get(newId).status,"archived");
  const created=await createProfessionalService(repoDb,input);
  assert.ok(isServiceId(created));
  assert.equal(repoCalls.at(-1).params[3],"draft");
  assert.equal(await updateProfessionalService(repoDb,created,1,input),true);
  assert.ok(repoCalls.at(-1).sql.includes("WHERE id=$12 AND revision=$13"));
  assert.deepEqual(repoCalls.at(-1).params.slice(-2),[created,1]);
  updateCount=0;
  assert.equal(await updateProfessionalService(repoDb,created,1,input),false);
  console.log("Professional services: publication gating, new ID, archived draft protection, bilingual validation, repository and revision checks passed.");
  console.log("Handler stub: German start, existing language, explicit switch, tampered callback, resume, submit, duplicate update, unknown service, cancel, and Talks draft protection passed.");
} finally {
  if(previousSecret === undefined) delete process.env.TELEGRAM_WEBHOOK_SECRET; else process.env.TELEGRAM_WEBHOOK_SECRET = previousSecret;
  if(previousAdmin === undefined) delete process.env.TELEGRAM_ADMIN_IDS; else process.env.TELEGRAM_ADMIN_IDS = previousAdmin;
  delete globalThis.__serviceInquiryTestDb;
  hook.deregister();
}
