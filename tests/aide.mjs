// Sert le site sur cette machine et l'ouvre dans Chromium. Aucun service extérieur n'est appelé.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

export const RACINE = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

export async function demarrer() {
  const serveur = createServer(async (q, r) => {
    const chemin = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
    try {
      const corps = await readFile(join(RACINE, chemin === '/' ? 'index.html' : chemin));
      r.writeHead(200, { 'content-type': TYPES[extname(chemin)] ?? 'text/html' }).end(corps);
    } catch {
      r.writeHead(404).end();
    }
  });
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  const navigateur = await chromium.launch({ executablePath: process.env.PW_NAVIGATEUR_CHEMIN || undefined });
  return { url: `http://127.0.0.1:${serveur.address().port}/`, navigateur, arreter: () => Promise.all([navigateur.close(), new Promise((ok) => (serveur.close(ok), serveur.closeAllConnections()))]) };
}

/** Ouvre la page. « pannes » reçoit les erreurs et les fichiers manquants ; « dehors », les adresses extérieures demandées. */
export async function ouvrir({ navigateur, url }, { ancre = '', sombre = false, mobile = false, adresse } = {}) {
  const contexte = await navigateur.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: mobile, hasTouch: mobile, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-FR' });
  const pannes = [], dehors = [];
  await contexte.route((u) => u.hostname !== '127.0.0.1', (r) => {
    const u = new URL(r.request().url());
    dehors.push(u.hostname);
    return adresse && u.pathname.includes('geocodage') ? r.fulfill({ json: adresse, headers: { 'access-control-allow-origin': '*' } }) : r.abort();
  });
  const page = await contexte.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => pannes.push(e.message));
  page.on('response', (r) => r.status() >= 400 && pannes.push(`${r.status()} ${r.url()}`));
  await page.goto(url + ancre);
  await page.locator('#compte').filter({ hasText: /\d/ }).waitFor({ state: 'attached' });
  return { page, pannes, dehors, fermer: () => contexte.close() };
}
