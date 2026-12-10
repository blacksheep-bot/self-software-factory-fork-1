/// <reference lib="dom" />
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const dur = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
};
const $ = (id: string) => document.getElementById(id)!;

async function refresh() {
  const s: any = await (await fetch("/api/status")).json();
  const c = s.current;
  const running = c && !c.idle;
  $("current").innerHTML = running
    ? `<p><b>Running:</b> ${esc(c.role)} of ${esc(c.department)} on <code>${esc(c.task)}</code> for ${dur(Date.now() - Date.parse(c.started))}</p>`
    : `<p><b>Idle</b>${c?.since ? ` since ${esc(c.since)}` : ""}</p>`;
  $("depts").innerHTML = s.departments
    .map((d: any) => `<div class="card ${running && c.department === d.name ? "running" : ""}">
      <h3>${esc(d.name)}</h3><small>${esc(d.head)}</small>
      <p>Mailbox: ${d.mailbox}</p>
      <p>Queue (${d.queue.length}):</p><ul>${d.queue.map((q: string) => `<li>${esc(q)}</li>`).join("")}</ul>
    </div>`)
    .join("");
  $("bootstrap").innerHTML = s.bootstrapQueue.map((q: string) => `<li>${esc(q)}</li>`).join("") || "<li>empty</li>";
  $("recent").innerHTML = s.recent.map((r: string) => `<pre>${esc(r)}</pre>`).join("");
}
refresh();
setInterval(refresh, 5000);
