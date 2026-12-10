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
  const slots: any[] = c?.slots ?? [];
  const busy = new Set(slots.map((x) => x.task.match(/^departments\/([^/]+)\//)?.[1]).filter(Boolean));
  $("current").innerHTML = slots.length
    ? `<ul>${slots.map((x) => `<li><b>Slot ${x.id}</b> ${esc(x.status)}: <code>${esc(x.task)}</code> (${esc(x.branch)}) for ${dur((x.finished ? Date.parse(x.finished) : Date.now()) - Date.parse(x.started))}</li>`).join("")}</ul>`
    : `<p><b>Idle</b>${c?.at ? ` as of ${esc(c.at)}` : ""}</p>`;
  $("depts").innerHTML = s.departments
    .map((d: any) => `<div class="card ${busy.has(d.name) ? "running" : ""}">
      <h3>${esc(d.name)}</h3><small>${esc(d.head)}</small>
      <p>Mailbox: ${d.mailbox}</p>
      <p>Queue (${d.queue.length}):</p><ul>${d.queue.map((q: string) => `<li>${esc(q)}</li>`).join("")}</ul>
    </div>`)
    .join("");
  $("current").innerHTML += s.conference ? `<p><b>Conference</b> ${esc(s.conference.dir)}: awaiting ${esc(s.conference.stage)}</p>` : "";
  $("bootstrap").innerHTML = s.bootstrapQueue.map((q: string) => `<li>${esc(q)}</li>`).join("") || "<li>empty</li>";
  const m: string[] = s.metrics ?? [];
  $("blocked").innerHTML = (s.blocked ?? []).map((b: { name: string; ageMs: number }) => `<li>${esc(b.name)} (${Math.round(b.ageMs / 3600000)}h)</li>`).join("") || "<li>none</li>";
  $("evals").innerHTML = s.evals?.length
    ? `<table><tr><th>When</th><th>Ruleset</th>${m.map((k) => `<th>${esc(k)}</th>`).join("")}</tr>${s.evals
        .map((r: any) => `<tr><td>${esc(r.at)}</td><td>${esc(r.ruleset)}</td>${m.map((k) => `<td>${r.metrics[k] ?? ""}</td>`).join("")}</tr>`)
        .join("")}</table>`
    : "<p>No eval runs yet (logs/evals.jsonl).</p>";
  $("recent").innerHTML = s.recent.map((r: string) => `<pre>${esc(r)}</pre>`).join("");
}
refresh();
setInterval(refresh, 5000);
