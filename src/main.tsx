import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/permanent-marker';
import './index.css';
import { GameShell } from './engine/GameShell';
import { Gallery } from './engine/Gallery';

const params = new URLSearchParams(window.location.search);

// ?verify re-solves every generated level (101–300) and reports the result.
if (params.has('verify')) {
  void import('./levels/book2/verify').then(({ verifyGenerated }) => {
    const t0 = performance.now();
    const problems = verifyGenerated();
    const ms = Math.round(performance.now() - t0);
    document.body.innerHTML = `<pre id="verify" style="color:#eee;padding:20px">${problems.length ? problems.join('\n') : 'ALL OK'} (${ms} ms)</pre>`;
    if (problems.length) console.error('verify failed', problems);
  });
} else {
  createRoot(document.getElementById('root')!).render(<StrictMode>{params.has('gallery') ? <Gallery /> : <GameShell />}</StrictMode>);
}
