import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the 十二分 product page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>十二分｜高中数学教师编试讲库<\/title>/);
  assert.match(html, /高中数学试讲库/);
  assert.match(html, /教材辅助入口/);
  assert.match(html, /问题驱动课题库/);
  assert.match(html, /完整讲稿/);
  assert.match(html, /教学流程图/);
  assert.match(html, /问题驱动/);
  assert.match(html, /<strong>4<\/strong>节论文课例改编/);
  assert.match(html, /当前讲稿/);
  assert.match(html, /✓ 当前选择/);
  assert.match(html, /73/);
  assert.match(html, /146/);
});

test("does not ship starter preview markers", async () => {
  const response = await render();
  const html = await response.text();
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});
