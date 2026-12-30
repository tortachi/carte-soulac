// La page dans un vrai navigateur : annonces, filtres, dates, favoris, ajout, liens reçus et contrastes.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { demarrer, ouvrir, RACINE } from './aide.mjs';

let site;
before(async () => (site = await demarrer()));
after(() => site.arreter());
const nombre = async (page) => parseInt(await page.locator('#compte').textContent());
/** Les annonces retenues par les filtres, telles que la page les a calculées. */
const retenues = (page) => page.evaluate(() => visibles.map(({ id, cap, p, mini, s, v }) => ({ id, cap, p, mini, s, v })));

test('la page s’affiche sans rien demander d’autre que les fonds de carte', async () => {
  const { page, pannes, dehors, fermer } = await ouvrir(site);
  assert.ok((await nombre(page)) > 500);
  await page.locator('.pin').first().waitFor();
  assert.ok(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px "Bricolage Grotesque"') && [...document.fonts].some((f) => f.status === 'loaded'))));
  assert.deepEqual([...new Set(dehors)].filter((h) => !['data.geopf.fr', 'server.arcgisonline.com'].includes(h)), []);
  assert.deepEqual(pannes, []);
  await fermer();
});

test('annonces : nom, lien, position, capacité et prix plausibles, sans doublon', async () => {
  const { page, fermer } = await ouvrir(site);
  const fautes = await page.evaluate(() => {
    const vus = new Set(), sorties = [];
    for (const x of D) {
      const prix = [...(x.w || []), ...Object.values(x.g || {}).flat(), ...(x.pj || []).map((p) => p[1])].filter((v) => v != null);
      const pb = [
        !x.n?.trim() && 'nom', !/^https:\/\//.test(x.u) && 'lien', !(x.la > 45.3 && x.la < 45.6 && x.lo > -1.2 && x.lo < -1) && 'position',
        !(Number.isInteger(x.cap) && x.cap > 0 && x.cap <= 30) && 'capacité', prix.some((v) => !(v > 0 && v < 1e5)) && 'prix', x.w && x.w.length !== 9 && 'semaines',
        !VILLES[x.v] && 'commune', !COL[x.s] && 'site', vus.has(x.u) && 'doublon',
      ].filter(Boolean);
      vus.add(x.u);
      if (pb.length) sorties.push(`${x.n} (${x.u}) : ${pb.join(', ')}`);
    }
    return sorties;
  });
  assert.deepEqual(fautes, []);
  await fermer();
});

test('filtres : budget, voyageurs et commune sont respectés, puis tout s’efface', async () => {
  const { page, pannes, fermer } = await ouvrir(site);
  const depart = await nombre(page);
  await page.fill('#max', '700');
  await page.fill('#cap', '4');
  await page.click('#plus');
  await page.selectOption('#com', 'Soulac');
  const l = await retenues(page);
  assert.ok(l.length > 0 && l.length < depart);
  assert.deepEqual(l.filter((x) => !(x.p <= 700 && x.cap >= 4 && x.v === 'Soulac')), []);
  await page.click('#effacer');
  assert.equal(await nombre(page), depart);
  assert.deepEqual(pannes, []);
  await fermer();
});

test('dates : une semaine choisie masque les logements pris et reste après un rechargement', async () => {
  const { page, pannes, fermer } = await ouvrir(site);
  await page.click('#dates');
  await page.click('#jours [data-j="9"]');
  await page.click('#sept');
  const choisies = await page.locator('#tdates').textContent();
  assert.match(choisies, /10/);
  assert.match(choisies, /17/);
  const etats = await page.evaluate(() => [du, au, visibles.length, visibles.filter((x) => x.et[0] === 'non').length]);
  assert.deepEqual([etats[0], etats[1], etats[3]], [9, 16, 0]);
  assert.ok(etats[2] > 0);
  await page.reload();
  assert.equal(await page.locator('#tdates').textContent(), choisies);
  assert.deepEqual(pannes, []);
  await fermer();
});

test('favori : gardé après un rechargement', async () => {
  const { page, fermer } = await ouvrir(site);
  await page.locator('#list .coeur').first().click();
  await page.reload();
  assert.match(await page.locator('#fav').textContent(), /1/);
  await page.click('#fav');
  assert.equal(await nombre(page), 1);
  await fermer();
});

test('ajouter une annonce : elle arrive sur la carte et reste sur l’appareil', async () => {
  const { page, pannes, fermer } = await ouvrir(site, { adresse: { features: [{ geometry: { coordinates: [-1.125, 45.51] }, properties: { score: 0.9, type: 'street', citycode: '33514', postcode: '33780', city: 'Soulac-sur-Mer' } }] } });
  await page.click('#ouvrir-ajout');
  for (const [nom, valeur] of Object.entries({ u: 'https://www.exemple.fr/annonce/1', n: 'Maison <b>test</b>', cap: '6', p: '900', adr: 'Rue de la Plage' })) await page.fill(`#fajout [name=${nom}]`, valeur);
  await page.click('#fajout [type=submit]');
  await page.locator('#list .fiche', { hasText: 'Maison <b>test</b>' }).waitFor();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('soulac-ajouts')).length), 1);
  assert.deepEqual(pannes, []);
  await fermer();
});

test('lien reçu : les favoris s’ouvrent ; du code ou un lien piégé ne passe pas', async () => {
  const ajouts = [
    { n: '<img src=x onerror="window.piege=1">', u: 'https://www.exemple.fr/2', la: 45.51, lo: -1.12, cap: 4, p: 800 },
    { n: 'Piège', u: 'javascript:alert(1)', la: 45.51, lo: -1.12, cap: 4, p: 800 },
  ];
  const { page, pannes, fermer } = await ouvrir(site, { ancre: `#favoris=&ajouts=${encodeURIComponent(JSON.stringify(ajouts))}` });
  assert.equal(await nombre(page), 1);
  assert.match(await page.locator('#info').textContent(), /1 logement reçu/);
  await page.locator('#list .nom').first().click();
  assert.equal(await page.evaluate(() => window.piege), undefined);
  assert.equal(await page.locator('#list img, a[href^="javascript"]').count(), 0);
  assert.deepEqual(pannes, []);
  await fermer();
});

test('la liste suit la carte dès qu’on la déplace, et le refus est respecté', async () => {
  const { page, pannes, fermer } = await ouvrir(site);
  const tout = await nombre(page);
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.waitForTimeout(400);
  assert.equal(await page.isChecked('#zone'), false, 'changer la taille de la fenêtre ne filtre pas');
  const zoomer = async () => {
    await page.click('.leaflet-control-zoom-in');
    await page.waitForTimeout(700);
  };
  await zoomer();
  await zoomer();
  await page.waitForFunction((n) => visibles.length < n, tout);
  assert.ok(await page.isChecked('#zone'));
  assert.match(await page.locator('#compte').textContent(), new RegExp(`sur ${tout}$`));
  assert.equal(await page.evaluate(() => visibles.every((x) => map.getBounds().contains([x.la, x.lo]))), true);
  await page.click('#tout');
  assert.equal(await nombre(page), tout);
  await zoomer();
  assert.equal(await page.isChecked('#zone'), false);
  assert.equal(await nombre(page), tout);
  await page.click('#list .fiche .nom');
  await page.waitForTimeout(700);
  assert.equal(await page.isChecked('#zone'), false, 'ouvrir une fiche ne filtre pas');
  assert.deepEqual(pannes, []);
  await fermer();
});

test('comparer : jusqu’à quatre favoris, avec les frais des agences dans le total', async () => {
  const { page, pannes, fermer } = await ouvrir(site, { mobile: true });
  const attendus = await page.evaluate(() => {
    const l = [D.find((x) => x.s === 'Airbnb' && x.p), D.find((x) => x.s === 'AJP Immobilier' && x.p && /^25 € de dossier \+ 100 €/.test(x.frais)), D.find((x) => x.s === 'Orpi'), ...D.filter((x) => x.s === 'Airbnb' && x.p).slice(5, 7)];
    localStorage.setItem('soulac-favoris', JSON.stringify(l.map((x) => x.id)));
    return eur(l[1].p + 125);
  });
  await page.reload();
  await page.click('#bascule');
  await page.click('#fav');
  await page.click('#comparer');
  assert.equal(await page.locator('.compa thead th').count(), 4);
  await page.click('#choix summary');
  assert.equal(await page.locator('#choix input:disabled').count(), 1, 'pas de cinquième');
  const agence = page.locator('#choix label', { hasText: await page.evaluate(() => D.find((x) => x.s === 'AJP Immobilier' && x.p && /^25 € de dossier \+ 100 €/.test(x.frais)).n) }).locator('input');
  if (!(await agence.isChecked())) {
    await page.locator('#choix input:checked').first().uncheck();
    await agence.check();
  }
  assert.ok((await page.locator('.compa b').allTextContents()).includes(attendus));
  while ((await page.locator('#choix input:checked').count()) > 2) await page.locator('#choix input:checked:enabled').first().uncheck();
  assert.equal(await page.locator('#choix input:checked:disabled').count(), 2, 'au moins deux');
  assert.ok(await page.evaluate(() => $('comparaison').scrollWidth <= $('comparaison').clientWidth));
  await page.click('#fermer-compa');
  assert.deepEqual(pannes, []);
  await fermer();
});

for (const sombre of [false, true])
  for (const mobile of [false, true])
    test(`contrastes et largeur : thème ${sombre ? 'sombre' : 'clair'}, ${mobile ? 'téléphone' : 'ordinateur'}`, async () => {
      const { page, pannes, fermer } = await ouvrir(site, { sombre, mobile });
      await page.evaluate(await readFile(`${RACINE}node_modules/axe-core/axe.min.js`, 'utf8'));
      // 24 fiches au début et 24 à la fin, avec et sans prix : les mille autres sont pareilles, et les lire prendrait une minute.
      const controler = async (ecran) => {
        const v = await page.evaluate(() => {
          document.querySelectorAll('#list .fiche:nth-child(n+25):nth-last-child(n+25)').forEach((f) => f.remove());
          return axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] });
        });
        assert.deepEqual(v.violations.map((x) => `${ecran} : ${x.id} ${x.nodes[0].target}`), []);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${ecran} : déborde en largeur`);
      };
      await controler('carte');
      if (mobile) await page.click('#bascule');
      await controler('liste');
      await page.click('#dates');
      await controler('calendrier');
      await page.click('#dates');
      await page.click('#ouvrir-ajout');
      await controler('ajout');
      await page.click('#fermer-ajout');
      await page.evaluate(() => {
        visibles.slice(0, 4).forEach((x) => favs.add(x.id));
      });
      await page.evaluate(() => {
        favSeuls = true;
        dessiner();
      });
      await page.click('#comparer');
      await controler('comparaison');
      assert.deepEqual(pannes, []);
      await fermer();
    });
