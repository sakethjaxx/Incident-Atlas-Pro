import { describe, it, expect } from "vitest";
import { chunkText, detectSectionIntent, extractNames, splitSentences } from "../index.js";

describe("splitSentences", () => {
  it.each([
    "Version 2.4.1 raised errors to 12.5% on db1.example.com. Rollback took 2.5 hours!",
    "No punctuation at all",
    "Ends mid number 3.5",
  ])("never loses text: %s", (text) => {
    expect(splitSentences(text).join(" ")).toBe(text);
  });

  it("keeps decimals inside one sentence", () => {
    expect(splitSentences("Errors hit 99.9% in v2.4.1. Then it recovered.")).toHaveLength(2);
  });
});

describe("chunkText limits", () => {
  it("indexes every word of a long paragraph full of decimals", () => {
    const text = Array.from({ length: 60 }, (_, i) => `Build 2.${i} raised errors to ${i}.5% on node${i}.`).join(" ");
    const indexed = chunkText(text).join(" ");
    for (const word of text.split(" ")) expect(indexed).toContain(word);
  });

  it.each([["words", "word ".repeat(2000)], ["one unbroken token", "x".repeat(5000)], ["sentences", "A short sentence here. ".repeat(200)]])(
    "never exceeds maxChars for %s", (_name, text) => {
      for (const chunk of chunkText(text, { maxChars: 300, overlap: 80 })) expect(chunk.length).toBeLessThanOrEqual(300);
    });
});

describe("detectSectionIntent", () => {
  it.each([
    ["What caused the outage?", "rootcause"],
    ["Why did checkout fail after it recovered?", "rootcause"],
    ["What was the root cause of the DNS outage?", "rootcause"],
    ["What fixed the root cause?", "fix"],
    ["How was the outage resolved?", "fix"],
    ["How did they prevent a repeat?", "fix"],
    ["How long was the API unavailable?", "impact"],
    ["How many customers were affected?", "impact"],
    ["When did the outage start?", "timeline"],
    ["Tell me about Redis", null],
    ["", null],
    [null, null],
  ])("%s gives %s", (question, expected) => expect(detectSectionIntent(question)).toBe(expected));
});

describe("extractNames", () => {
  it.each([
    ["What caused the Zoom outage in August 2020?", ["zoom"]],
    ["Why did the API return DNS errors?", []],
    ["GitHub was down why?", ["github"]],
    ["Why did Redis fail?", ["redis"]],
    [undefined, []],
  ])("%s", (question, expected) => expect(extractNames(question)).toEqual(expected));
});
