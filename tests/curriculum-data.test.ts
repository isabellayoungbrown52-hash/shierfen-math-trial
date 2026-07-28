import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { sections, teachingCases, volumes } from "../data/curriculum";
import {
  RESEARCH_REFERENCES,
  bookReferenceFor,
  problemOriginFor,
  researchCaseFor,
  researchReferenceForId,
} from "../data/problem-driven";

test("curriculum covers five volumes, eighteen chapters, and seventy-three sections", () => {
  assert.equal(volumes.length, 5);
  assert.equal(volumes.reduce((sum, volume) => sum + volume.chapters.length, 0), 18);
  assert.equal(sections.length, 73);
  assert.equal(new Set(sections.map((section) => section.id)).size, 73);
});

test("every section can be classified for problem-driven teaching", () => {
  for (const section of sections) {
    assert.match(problemOriginFor(section), /本原性问题|派生性问题/);
  }
  assert.ok(sections.filter((section) => bookReferenceFor(section)).length >= 8);
});

test("research cases only point to audited high-quality references", () => {
  assert.ok(RESEARCH_REFERENCES.length >= 5);
  assert.ok(RESEARCH_REFERENCES.every((source) => /已核对/.test(source.evidence)));
  assert.ok(RESEARCH_REFERENCES.every((source) => !/商业|培训站|教案站/.test(source.quality)));
  for (const section of sections) {
    const researchCase = researchCaseFor(section);
    if (researchCase) assert.ok(researchReferenceForId(researchCase.sourceId), section.id);
  }
  assert.equal(sections.filter((section) => researchCaseFor(section)).length, 4);
});

test("legacy online lesson-case pool has been removed", () => {
  const pageSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(pageSource, /SOURCE_POOL|sourceIdsFor|statics\.scnu|sxjxtx\.swu|spacelib\.zjhu/);
});

test("every section has two complete reference cases", () => {
  assert.equal(teachingCases.length, 146);
  for (const section of sections) {
    const cases = teachingCases.filter((item) => item.sectionId === section.id);
    assert.equal(cases.length, 2, section.id);
    assert.deepEqual(new Set(cases.map((item) => item.style)), new Set(["教材逻辑型", "问题探究型"]));
    for (const item of cases) {
      assert.equal(item.durationMinutes, 12);
      assert.equal(item.segments.length, 6);
      assert.ok(item.keyQuestions.length >= 3);
    }
  }
});

test("section-specific teaching fields are populated", () => {
  const required = ["code", "title", "volume", "chapter", "focus", "hook", "coreQuestion", "example", "board", "pitfall"] as const;
  for (const section of sections) {
    for (const key of required) assert.ok(section[key].trim().length > 0, `${section.id}.${key}`);
  }
});
