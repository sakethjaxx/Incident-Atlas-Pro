/** Answers must come from the right incident or not at all. Requires Postgres. */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { buildApp } from "../app.js";
import { prisma } from "../lib/prisma.js";

const app = buildApp();
const AUTH = { Authorization: "Bearer dev-secret" };
const ids = [];

const REPORTS = [
  ["Acme checkout outage", "Acme", "Checkout was down for 2.5 hours and 14.2% of orders failed.",
    "The outage was caused by an expired certificate on gateway v2.4.1. Nobody received the expiry alert.",
    "Engineers rotated the certificate and added automated renewal."],
  ["Globex search outage", "Globex", "Search was unavailable for 40 minutes.",
    "The outage was caused by a full disk, triggered by verbose logging, due to a debug flag.",
    "The debug flag was removed."],
];

beforeAll(async () => {
  for (const [title, company, impact, cause, fix] of REPORTS) {
    const res = await request(app).post("/ingest/manual").set(AUTH)
      .send({ title, company, rawText: `Impact\n${impact}\n\nRoot Cause\n${cause}\n\nFix\n${fix}` });
    expect(res.status).toBe(201);
    ids.push(res.body.id);
  }
});

afterAll(async () => {
  await prisma.$executeRaw`DELETE FROM "audit_logs"`;
  await prisma.$executeRaw`DELETE FROM "graph_edges"`;
  await prisma.incident.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});

const ask = async (question) => (await request(app).post("/qa").set(AUTH).send({ question })).body;

describe("POST /qa grounding", () => {
  it("answers a root cause question from the right company only", async () => {
    const body = await ask("What caused the Acme checkout outage?");
    expect(body.status).toBe("answered");
    expect(body.answer).toContain("expired certificate on gateway v2.4.1");
    expect(body.answer).not.toContain("disk");
    expect(new Set(body.citations.map((c) => c.incidentId))).toEqual(new Set([ids[0]]));
  });

  it("keeps decimals in the answer", async () => {
    expect((await ask("How long was the Acme checkout down?")).answer).toContain("2.5 hours");
  });

  it("refuses when the named company is not in the evidence", async () => {
    const body = await ask("What caused the Zoom outage?");
    expect(body.status).toBe("refused");
    expect(body.refusal.message).toMatch(/zoom/i);
  });
});
