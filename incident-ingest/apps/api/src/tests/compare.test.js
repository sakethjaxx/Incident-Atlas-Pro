/** Integration tests for POST /compare. Requires a running Postgres database. */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { buildApp } from "../app.js";
import { prisma } from "../lib/prisma.js";

const app = buildApp();
const ids = [];

beforeAll(async () => {
  for (const [title, cause] of [["Cert expiry", "An expired certificate."], ["Disk full", "Verbose logging filled the disk."]]) {
    const row = await prisma.incident.create({
      data: { title, sections: { create: [{ type: "rootcause", text: cause }, { type: "timeline", text: "Not compared." }] } },
    });
    ids.push(row.id);
  }
});

afterAll(async () => {
  await prisma.section.deleteMany({ where: { incidentId: { in: ids } } });
  await prisma.incident.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});

const compare = (body) => request(app).post("/compare").send(body);

describe("POST /compare", () => {
  it("compares two incidents with citations", async () => {
    const res = await compare({ incidentIds: ids, question: "Compare these incidents" });
    expect(res.status).toBe(200);
    expect(res.body.comparison.hasComparison).toBe(true);
    expect(res.body.comparison.comparisonTable).toHaveLength(2);
    expect(res.body.comparison.answer).toMatch(/expired certificate.*\[C\d\].*Verbose logging.*\[C\d\]/);
  });

  it.each([
    ["one id", () => ({ incidentIds: ids.slice(0, 1) })],
    ["a malformed id", () => ({ incidentIds: [ids[0], "not-a-uuid"] })],
    ["too many ids", () => ({ incidentIds: Array.from({ length: 11 }, () => randomUUID()) })],
    ["unknown ids", () => ({ incidentIds: [randomUUID(), randomUUID()] })],
    ["a question that is not text", () => ({ incidentIds: ids, question: { a: 1 } })],
  ])("rejects %s with 400", async (_name, body) => {
    expect((await compare(body())).status).toBe(400);
  });
});
