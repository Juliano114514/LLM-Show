import {regionalFirstRound} from './regional-review-contract.mjs';

const query = new URLSearchParams(location.search);
const requested = Number(query.get('round'));
const historicalProof = location.pathname.endsWith('/formal-review.html');
const historicalAudit = location.pathname.endsWith('/browser-audit.html');

function openRegional() {
  const target = new URL('/regional-review.html', location.href);
  for (const name of ['round', 'character']) {
    if (query.has(name)) target.searchParams.set(name, query.get(name));
  }
  location.replace(target);
}

if (requested >= regionalFirstRound) {
  openRegional();
} else if (!requested && !historicalProof && !historicalAudit) {
  const index = await fetch('/review-rounds/regional-index.json', {cache:'no-store'}).catch(()=>null);
  if (index?.ok) openRegional();
  else await import('./main.jsx');
} else if (historicalProof) {
  await import('./formal-review.mjs');
} else if (historicalAudit) {
  await import('./browser-audit.mjs');
} else {
  await import('./main.jsx');
}
