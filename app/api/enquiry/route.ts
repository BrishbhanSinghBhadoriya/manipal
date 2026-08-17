import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATES = new Set([
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
]);
const COURSES = new Set([
  "MBA", "MCA", "M.Com", "MCom", "MSc", "MA", "BBA", "BCA", "B.Com", "BCom", "BA",
]);

interface EnquiryPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  program?: unknown;
  state?: unknown;
  source?: unknown;
  url?: unknown;
  campaign?: unknown;
  university?: unknown;
}

const PHONE_COUNTRY_PREFIX = process.env.PHONE_COUNTRY_PREFIX ?? "+91";
const API_TIMEOUT_MS = 15000;

async function fetchWithTimeout(url: string, opts: RequestInit, ms: number) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function POST(req: Request) {
  let body: EnquiryPayload;
  try {
    body = (await req.json()) as EnquiryPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phoneRaw = typeof body.phone === "string" ? body.phone : "";
  const program = typeof body.program === "string" ? body.program.trim() : "";
  const state = typeof body.state === "string" ? body.state.trim() : "";
  const source =
    typeof body.source === "string"
      ? body.source
      : typeof body.url === "string"
        ? body.url
        : "";
  const campaign = typeof body.campaign === "string" ? body.campaign : "";
  const university =
    typeof body.university === "string" && body.university.length > 0
      ? body.university
      : "Manipal University";

  if (!name) return NextResponse.json({ ok: false, error: "Name is required." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: "Please enter a valid email ID." }, { status: 400 });

  const cleanPhone = phoneRaw.replace(/\D/g, "");
  if (cleanPhone.length !== 10) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid 10-digit phone number." },
      { status: 400 }
    );
  }
  if (!program || !COURSES.has(program)) {
    return NextResponse.json({ ok: false, error: "Please select a valid course." }, { status: 400 });
  }
  if (!state || !STATES.has(state)) {
    return NextResponse.json({ ok: false, error: "Please select a valid state." }, { status: 400 });
  }

  const phoneWithPrefix = PHONE_COUNTRY_PREFIX + cleanPhone;

  const record = {
    name,
    email,
    phone: cleanPhone,
    phone_with_prefix: phoneWithPrefix,
    program,
    state,
    source,
    campaign,
    university,
    receivedAt: new Date(),
  };

  console.log(
    `[ENQUIRY] Incoming lead: name="${record.name}" phone=${record.phone} program=${record.program} state=${record.state} campaign=${record.campaign || "N/A"}`
  );

  /* ------------------------------------------------------------
     1) MongoDB mein save karo (DB_NAME = onlinemanipalsecond, collection = enquiries)
     ------------------------------------------------------------ */
  let insertedId: string | null = null;
  try {
    const db = await getDb();
    const result = await db.collection("enquiries").insertOne(record);
    insertedId = result.insertedId ? String(result.insertedId) : null;
    console.log(`[ENQUIRY][MONGO] Saved with _id=${insertedId}`);
  } catch (dbErr) {
    console.error("[ENQUIRY][MONGO] Save failed:", dbErr);
  }

  /* ------------------------------------------------------------
     2) Neodove Leads API (API_ENDPOINT from .env.local) par forward karo
     ------------------------------------------------------------ */
  const neodoveUrl = process.env.API_ENDPOINT;
  const neodoveApiKey = process.env.NEODOVE_API_KEY || process.env.API_KEY || "";
  let neodoveStatus: "not-configured" | "success" | "failed" | "timeout" = "not-configured";
  let neodoveResponse: string = "";

  if (neodoveUrl) {
    try {
      const trimmedName = record.name.trim();
      const nameParts = trimmedName.split(/\s+/).filter(Boolean);
      const first_name = nameParts[0] || trimmedName || "N/A";
      const last_name = nameParts.slice(1).join(" ") || ".";

      const neodovePayload: Record<string, unknown> = {
        name: trimmedName,
        full_name: trimmedName,
        first_name,
        last_name,
        email: record.email,
        phone_number: phoneWithPrefix,
        phone: phoneWithPrefix,
        mobile: phoneWithPrefix,
        program: record.program,
        course: record.program,
        state: record.state,
        university: record.university,
        source: record.source || "Website",
        campaign: record.campaign || "",
        mongo_id: insertedId ?? "",
        created_at: record.receivedAt.toISOString(),
      };

      const authHeaders: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      if (neodoveApiKey) {
        authHeaders["Authorization"] = neodoveApiKey.startsWith("Bearer ")
          ? neodoveApiKey
          : `Bearer ${neodoveApiKey}`;
        authHeaders["api-key"] = neodoveApiKey;
        authHeaders["x-api-key"] = neodoveApiKey;
      }

      console.log(`[ENQUIRY][NEODOVE] Sending POST -> ${neodoveUrl.substring(0, 60)}...`);
      console.log(`[ENQUIRY][NEODOVE] Payload:`, JSON.stringify(neodovePayload));

      const res = await fetchWithTimeout(
        neodoveUrl,
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify(neodovePayload),
        },
        API_TIMEOUT_MS
      );

      neodoveResponse = await res.text().catch(() => "");

      if (res.ok) {
        neodoveStatus = "success";
        console.log(
          `[ENQUIRY][NEODOVE] ✅ SUCCESS status=${res.status} response=${neodoveResponse.slice(0, 300)}`
        );
      } else {
        neodoveStatus = "failed";
        console.error(
          `[ENQUIRY][NEODOVE] ❌ FAILED status=${res.status} ${res.statusText} body=${neodoveResponse.slice(0, 500)}`
        );
      }
    } catch (neErr: unknown) {
      const errName = (neErr as { name?: string })?.name;
      if (errName === "AbortError" || errName === "TimeoutError") {
        neodoveStatus = "timeout";
        console.error(`[ENQUIRY][NEODOVE] ⏱️ TIMEOUT after ${API_TIMEOUT_MS}ms`);
      } else {
        neodoveStatus = "failed";
        console.error("[ENQUIRY][NEODOVE] ❌ Network/Exception failed:", neErr);
      }
    }
  } else {
    console.warn("[ENQUIRY][NEODOVE] ⚠️ API_ENDPOINT not set in .env.local — CRM skip");
  }

  /* ------------------------------------------------------------
     3) Optional extra webhook (ENQUIRY_WEBHOOK_URL)
     ------------------------------------------------------------ */
  const extraWebhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (extraWebhook && extraWebhook !== neodoveUrl) {
    try {
      await fetchWithTimeout(
        extraWebhook,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...record, mongo_id: insertedId }),
        },
        API_TIMEOUT_MS
      ).then((r) => {
        console.log(
          `[ENQUIRY][EXTRA_WEBHOOK] status=${r.status}`
        );
      }).catch(() => { /* swallow */ });
    } catch {
      /* swallow */
    }
  }

  console.log(
    `[ENQUIRY] DONE mongo=${insertedId ? "saved:" + insertedId : "SKIPPED"} | neodove=${neodoveStatus}${neodoveStatus !== "not-configured" ? "" : " (API_ENDPOINT missing)"}`
  );

  return NextResponse.json({
    ok: true,
    id: insertedId ?? `fallback_${Date.now()}`,
    neodove: neodoveStatus,
    mongo: insertedId ? "saved" : "skipped",
  });
}

export async function GET() {
  return NextResponse.json(
    { ok: false, error: "Method GET not allowed. Use POST." },
    { status: 405, headers: { Allow: "POST" } }
  );
}
