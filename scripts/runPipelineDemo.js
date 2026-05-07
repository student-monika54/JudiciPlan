#!/usr/bin/env node
const fileId = process.argv[2];
if (!fileId) {
  console.error('Usage: node runPipelineDemo.js <fileId>');
  process.exit(2);
}

(async () => {
  const ports = [5198, 3001];
  let base = null;

  for (const p of ports) {
    try {
      const res = await fetch(`http://localhost:${p}/api/verify?fileId=${encodeURIComponent(fileId)}`, { method: 'GET' });
      if (res.ok || res.status === 404) {
        base = `http://localhost:${p}`;
        console.log('Detected running server on port', p);
        break;
      }
    } catch (e) {
      // try next port
    }
  }

  if (!base) {
    console.error('Could not reach local Next server on ports 5198 or 3001. Is the dev server running?');
    process.exit(3);
  }

  console.log('Calling /api/extract');
  const ext = await fetch(`${base}/api/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  }).then((r) => r.json());
  console.log('Extract response:', ext);

  console.log('Calling /api/generate');
  const gen = await fetch(`${base}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  }).then((r) => r.json());
  console.log('Generate response:', gen);

  console.log('Fetching case via /api/verify');
  const caseRec = await fetch(`${base}/api/verify?fileId=${encodeURIComponent(fileId)}`).then((r) => r.json());
  console.log('Case record:', caseRec);

  if (!caseRec.actions || caseRec.actions.length === 0) {
    console.log('No actions to verify');
    process.exit(0);
  }

  const action = caseRec.actions[0];
  console.log('Approving first action:', action.id);

  const post = await fetch(`${base}/api/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId, actionId: action.id, status: 'approved' }),
  }).then((r) => r.json());

  console.log('Verify POST response:', post);

  console.log('Done. Now fetching dashboard page to confirm approved item.');
  const dash = await fetch(`${base}/dashboard`).then((r) => r.text());
  console.log('Dashboard HTML length:', dash.length);
})();
