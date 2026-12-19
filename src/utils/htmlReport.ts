import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Self-contained HTML report generator.
 *
 * Reads the Allure result JSON + attachments in allure-results/ and writes
 * ONE html file with everything embedded (screenshots as base64, logs inline),
 * so it opens directly from disk — no server, no CORS, no Allure CLI/Java.
 * Shows per test: description, severity/issue labels, status, named steps
 * with screenshots, execution log, and failure details.
 */

interface Attachment { name: string; source: string; type?: string }
interface StepResult {
  name: string; status?: string; steps?: StepResult[]; attachments?: Attachment[];
}
interface TestResult {
  name: string; status?: string; description?: string;
  statusDetails?: { message?: string; trace?: string };
  labels?: Array<{ name: string; value: string }>;
  steps?: StepResult[]; attachments?: Attachment[]; start?: number; stop?: number;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const statusColor: Record<string, string> = {
  passed: '#1a7f37', failed: '#cf222e',
};

/** Report shows only Passed/Failed; Allure 'broken'/'skipped' map to failed. */
const normalizeStatus = (status?: string): 'passed' | 'failed' =>
  status === 'passed' ? 'passed' : 'failed';

async function attachmentHtml(dir: string, att: Attachment): Promise<string> {
  try {
    const data = await readFile(join(dir, att.source));
    if (att.type?.startsWith('image/')) {
      return `<figure><img alt="${esc(att.name)}" src="data:${att.type};base64,${data.toString('base64')}">` +
        `<figcaption>${esc(att.name)}</figcaption></figure>`;
    }
    if (att.type?.startsWith('text/')) {
      return `<details open><summary>${esc(att.name)}</summary><pre>${esc(data.toString('utf-8'))}</pre></details>`;
    }
  } catch { /* attachment file missing — skip */ }
  return '';
}

/** Only our named test steps, not raw WebDriver command steps. */
function namedSteps(steps: StepResult[] = []): StepResult[] {
  return steps.filter((s) => !s.name.includes('execution log') && (
    /^(TC\d|B\d|BUG-\d)/.test(s.name) ||
    (s.attachments ?? []).some((a) => a.type?.startsWith('image/'))));
}

async function stepHtml(dir: string, step: StepResult): Promise<string> {
  const color = statusColor[normalizeStatus(step.status)];
  let html = `<li class="step"><div class="step-head"><span class="badge" style="background:${color}">${normalizeStatus(step.status)}</span><span>${esc(step.name)}</span></div>`;
  let hasImage = false;
  for (const att of step.attachments ?? []) {
    if (att.type?.startsWith('image/')) hasImage = true;
    html += await attachmentHtml(dir, att);
  }
  if (!hasImage) {
    // Fallback: step() also saves screenshots/<step-slug>.png — embed that.
    const slug = step.name.replace(/[^a-zA-Z0-9]+/g, '-');
    for (const candidate of [`screenshots/${slug}.png`, `screenshots/${slug}-FAILED.png`]) {
      try {
        const data = await readFile(candidate);
        html += `<figure><img alt="${esc(step.name)}" src="data:image/png;base64,${data.toString('base64')}">` +
          `<figcaption>${esc(candidate)}</figcaption></figure>`;
        break;
      } catch { /* try next */ }
    }
  }
  html += '</li>';
  return html;
}

export async function generateHtmlReport(
  resultsDir = 'allure-results',
  outFile = 'test-report.html',
): Promise<string> {
  const files = (await readdir(resultsDir)).filter((f) => f.endsWith('-result.json'));
  const tests: TestResult[] = [];
  for (const f of files) {
    try { tests.push(JSON.parse(await readFile(join(resultsDir, f), 'utf-8'))); } catch { /* skip */ }
  }
  tests.sort((a, b) => (a.start ?? 0) - (b.start ?? 0));

  const counts = tests.reduce<Record<string, number>>((acc, t) => {
    const status = normalizeStatus(t.status);
    acc[status] = (acc[status] ?? 0) + 1;
    return acc;
  }, {});

  const groups: Record<string, string[]> = { failed: [], passed: [] };
  for (const t of tests) {
    let body = '';
    const status = normalizeStatus(t.status);
    const color = statusColor[status];
    const labels = (t.labels ?? [])
      .filter((l) => ['severity', 'tag'].includes(l.name))
      .map((l) => `<span class="label">${esc(l.name)}: ${esc(l.value)}</span>`).join(' ');
    const duration = t.start && t.stop ? `${((t.stop - t.start) / 1000).toFixed(1)}s` : '';
    const searchText = esc(`${t.name} ${status} ${(t.labels ?? []).map((l) => l.value).join(' ')}`.toLowerCase());
    body += `<details class="test" data-status="${status}" data-search="${searchText}"><summary><span class="badge" style="background:${color}">${status}</span><span class="test-name">${esc(t.name)}</span><small>${duration}</small></summary><div class="test-body">`;
    if (labels) body += `<p>${labels}</p>`;
    if (t.description) body += `<p class="desc">${esc(t.description)}</p>`;
    const steps = namedSteps(t.steps);
    if (steps.length) {
      body += '<h3>Steps</h3><ol>';
      for (const s of steps) body += await stepHtml(resultsDir, s);
      body += '</ol>';
    }
    for (const att of t.attachments ?? []) body += await attachmentHtml(resultsDir, att);
    if (t.statusDetails?.message) {
      body += `<h3>Failure</h3><pre class="fail">${esc(t.statusDetails.message)}</pre>`;
      if (t.statusDetails.trace) body += `<details><summary>Stack trace</summary><pre>${esc(t.statusDetails.trace)}</pre></details>`;
    }
    body += '</div></details>';
    groups[status].push(body);
  }

  const category = (title: string, items: string[]) => items.length
    ? `<section class="category" data-category="${title.toLowerCase()}"><h2 class="cat-title">${title} (${items.length})</h2>${items.join('')}</section>`
    : '';
  const body = category('Failed', groups.failed)
    + category('Passed', groups.passed);
  const summary = Object.entries(counts)
    .map(([k, v]) => `<span class="badge" style="background:${statusColor[k]}">${esc(k)}: ${v}</span>`)
    .join(' ');

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Mobile Test Report</title>
<style>
*{box-sizing:border-box} body{font-family:system-ui,Segoe UI,Arial,sans-serif;margin:0;color:#1f2328;background:#f6f8fa}
header{background:#0d1117;color:#fff;padding:28px 32px} header h1{margin:0 0 8px;font-size:26px}
header p{margin:0;color:#9da7b3} main{max-width:980px;margin:24px auto;padding:0 16px 40px}
.badge{color:#fff;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.label{background:#ddf4ff;color:#0969da;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600}
.test{background:#fff;border:1px solid #d0d7de;border-radius:12px;padding:6px 24px;margin:12px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.test>summary{cursor:pointer;padding:14px 0;display:flex;gap:10px;align-items:center;list-style:none}
.test>summary::-webkit-details-marker{display:none}
.test>summary::before{content:'▶';color:#57606a;font-size:12px}
.test[open]>summary::before{content:'▼'}
.test-name{font-weight:600;font-size:16px} .test-body{padding-bottom:16px}
.cat-title{font-size:20px;margin:28px 0 4px}
.search{width:100%;padding:12px 16px;font-size:15px;border:1px solid #d0d7de;border-radius:10px;margin:20px 0 4px}
.no-results{display:none;color:#57606a;padding:16px 0}
.test h2{margin:0 0 10px;font-size:18px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.test h3{margin:18px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#57606a}
.desc{color:#424a53;background:#f6f8fa;border-left:4px solid #0969da;padding:10px 14px;border-radius:0 8px 8px 0}
ol{padding-left:20px} .step{margin:12px 0} .step-head{display:flex;gap:10px;align-items:center;font-weight:500}
pre{background:#0d1117;color:#c9d1d9;padding:14px;overflow:auto;border-radius:8px;font-size:12px;line-height:1.5}
pre.fail{background:#ffebe9;color:#82071e} img{max-width:300px;border:1px solid #d0d7de;border-radius:10px;display:block}
figure{display:inline-block;margin:10px 12px 4px 0;vertical-align:top} figcaption{font-size:12px;color:#57606a;margin-top:4px}
small{color:#57606a;font-weight:normal} summary{cursor:pointer;font-weight:600;margin:10px 0}
</style></head><body>
<header><h1>Mobile Test Report</h1>
<p>Sauce Labs My Demo App (Android) · Generated ${esc(new Date().toLocaleString())} · ${tests.length} tests &nbsp; ${summary}</p></header>
<main>
<input class="search" id="search" type="search" placeholder="Filter by test name, ID (TC1, B1, BUG-01), status, severity...">
<p class="no-results" id="noResults">No tests match your filter.</p>
${body}
</main>
<script>
const input=document.getElementById('search');
input.addEventListener('input',()=>{
  const q=input.value.trim().toLowerCase(); let visible=0;
  document.querySelectorAll('details.test').forEach(el=>{
    const show=!q||el.dataset.search.includes(q);
    el.style.display=show?'':'none'; if(show)visible++;
  });
  document.querySelectorAll('section.category').forEach(cat=>{
    const any=[...cat.querySelectorAll('details.test')].some(el=>el.style.display!=='none');
    cat.style.display=any?'':'none';
  });
  document.getElementById('noResults').style.display=visible?'none':'block';
});
</script>
</body></html>`;

  await mkdir('.', { recursive: true });
  await writeFile(outFile, html, 'utf-8');
  return outFile;
}
