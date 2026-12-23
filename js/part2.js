// Onglet « Préparer la Part 2 » : dates de la transition, check-list d'avant la maintenance et conversion de
// l'équipement, de la pierre et des gemmes portés, d'après les trois articles d'Amazon (4, 21 et 22 décembre 2026).
// Rien n'est estimé : chaque règle et chaque table vient d'un article (P2_SRC), les taux non publiés sont signalés.
// Scripts classiques de js/ chargés dans l'ordre d'index.html, qui partagent leurs déclarations de premier niveau.
'use strict';

const P2_SRC = {
  gear: { url: 'https://www.playlostark.com/en-us/news/articles/part-2-changes-gear-growth-systems', date: '2026-12-04', title: 'Lost Ark Part 2: Changes to Gear, Growth, and Other Systems' },
  dates: { url: 'https://www.playlostark.com/en-us/news/articles/transition-key-dates', date: '2026-12-21', title: 'Lost Ark Transition: Key Dates and What to Expect' },
  shop: { url: 'https://www.playlostark.com/en-us/news/articles/part-2-services-and-shop-changes', date: '2026-12-22', title: 'Lost Ark Part 2: Changes to Time-Limited Services and Shop Products' }
};

// Dates de l'article du 21 décembre. utc : instant (heure PT convertie, janvier = UTC−8) ; dateOnly : jour seul.
const P2_DATES = [
  { key: 'powerpass', utc: Date.UTC(2026, 11, 16), dateOnly: true, src: 'gear',
    fr: 'Fin des ventes du Powerpass', en: 'Powerpass sales end' },
  { key: 'royal', utc: Date.UTC(2026, 11, 30), dateOnly: true, src: 'dates',
    fr: 'Maintenance du 30 décembre : plus aucun achat de Royal Crystals ensuite', en: 'December 30 maintenance: no Royal Crystal purchases after it' },
  { key: 'optout', utc: Date.UTC(2027, 0, 12, 7, 59), pt: { fr: '11 janv. 2027, 23:59 PT', en: 'Jan 11, 2027, 11:59 pm PT' }, src: 'dates',
    fr: 'Dernier délai pour annuler un refus du transfert (opt-out)', en: 'Last call to reverse an opt-out' },
  { key: 'shop', utc: Date.UTC(2027, 0, 13, 8, 0), pt: { fr: '13 janv. 2027, 00:00 PT', en: 'Jan 13, 2027, 12:00 am PT' }, src: 'dates',
    fr: 'Fermeture de la boutique, de l\'échange de devises et de la boutique secrète de Mari', en: 'Store, currency exchange and Mari\'s Secret Shop close' },
  { key: 'maint', utc: Date.UTC(2027, 0, 18), dateOnly: true, label: { fr: '17 janv. 2027 PT (18 janv. UTC)', en: 'Jan 17, 2027 PT (Jan 18 UTC)' }, src: 'dates',
    fr: 'Début de la maintenance de transition vers Smilegate (heure exacte annoncée plus tard)', en: 'Transition maintenance to Smilegate begins (exact time to be announced)' },
  { key: 'reopen', utc: Date.UTC(2027, 0, 20), dateOnly: true, src: 'dates',
    fr: 'Réouverture visée (un objectif, pas un engagement) ; la Part 2 est appliquée à la transition', en: 'Target reopening (a target, not a commitment); Part 2 is applied on the transition date' }
];
const P2_MAINT_UTC = Date.UTC(2027, 0, 18);
const P2_REOPEN_UTC = Date.UTC(2027, 0, 20);

// Check-list : group 'shop' (avant la fermeture de la boutique, 13 janvier) ou 'game' (avant la maintenance).
// scope : char (sur chaque personnage), roster, account (compte), guild.
const P2_CHECKLIST = [
  { id: 'mari', group: 'shop', scope: 'account', src: 'shop',
    fr: ['Dépenser les Blue Crystals à la boutique secrète de Mari', 'La boutique de Mari ferme au début de la maintenance du 13 janvier et n\'existe plus dans la boutique de la Part 2. Les Blue Crystals non dépensés restent sur le compte.'],
    en: ['Spend Blue Crystals at Mari\'s Secret Shop', 'Mari\'s Secret Shop closes when the January 13 maintenance starts and is not part of the Part 2 shop. Unspent Blue Crystals stay on the account.'] },
  { id: 'aura-free', group: 'shop', scope: 'account', src: 'shop',
    fr: ['Utiliser les Auras cristallines gratuites', 'Une Aura cristalline gratuite encore dans l\'inventaire après la transition est supprimée.'],
    en: ['Use free Crystalline Aura items', 'Free Crystalline Aura left unused after the transition is deleted.'] },
  { id: 'aura-paid', group: 'shop', scope: 'account', src: 'shop',
    fr: ['Utiliser les Auras cristallines payantes si possible', 'L\'Aura active devient une Arkia\'s Blessing de même durée sur chaque roster qui a un personnage. Une Aura payante restée dans l\'inventaire devient un objet Arkia\'s Blessing qui ne vaudra que pour le roster qui l\'utilise.'],
    en: ['Use paid Crystalline Aura when possible', 'An active Aura becomes Arkia\'s Blessing for the same duration on every roster with a character. A paid Aura left in the inventory becomes an Arkia\'s Blessing item that only applies to the roster that uses it.'] },
  { id: 'permanent', group: 'shop', scope: 'account', src: 'shop',
    fr: ['Acheter les produits permanents encore voulus', 'Certains produits ne seront plus vendus (skins, montures, familiers, packs de niveau, « [Monthly] T4 Growth Support Pack »…). Ce qui est déjà acheté reste.'],
    en: ['Buy the permanent products you still want', 'Some products leave the shop (skins, mounts, pets, level packs, "[Monthly] T4 Growth Support Pack"…). Items already bought stay.'] },
  { id: 'royal', group: 'shop', scope: 'account', src: 'dates',
    fr: ['Royal Crystals : dépenser ce qui doit l\'être (facultatif)', 'Plus d\'achat après la maintenance du 30 décembre. Le solde est conservé, rattaché à la région du personnage de plus haut niveau du compte.'],
    en: ['Royal Crystals: spend what you want to (optional)', 'No purchases after the December 30 maintenance. The balance carries over, assigned to the region of the account\'s highest-level character.'] },
  { id: 't3mats', group: 'game', scope: 'roster', src: 'gear',
    fr: ['Échanger les matériaux d\'affinage T3 contre des T4', 'PNJ « Honing Material Exchange ». Les matériaux T3 sont supprimés sans remplacement, sauf les Honor Shards (et leurs bourses), changés en argent.'],
    en: ['Exchange Tier 3 honing materials for Tier 4', '"Honing Material Exchange" NPC. Tier 3 materials are removed with no replacement, except Honor Shards (and pouches), which become Silver.'] },
  { id: 'bracelet', group: 'game', scope: 'char', src: 'gear',
    fr: ['Imprégner un effet sur chaque bracelet T4 qui n\'en a pas', 'Seul le meilleur bracelet de chaque personnage devient un parchemin d\'infusion du Sigil (grade 1 à 21, d\'après ses effets ; DPS et support notés à part, le meilleur des deux compte). Les autres, et les bracelets sans effet imprégné, sont démantelés (échangeables contre de l\'argent). Les bracelets T3 sont supprimés.'],
    en: ['Imbue an effect on every Tier 4 bracelet that has none', 'Only each character\'s best bracelet becomes a Sigil Magick Infusion Scroll (grade 1 to 21, from its effects; DPS and support scored separately, the better one counts). Others, and bracelets with no imbued effect, are dismantled (exchangeable for Silver). Tier 3 bracelets are removed.'] },
  { id: 't3gems', group: 'game', scope: 'roster', src: 'gear',
    fr: ['Fusionner les gemmes T3 de niveau 1 et 2 jusqu\'au niveau 3 au moins', 'Gemmes d\'Anéantissement / Flamme pourpre (Annihilation / Crimson Flame) : niv. 1 et 2 supprimées ; niv. 3 à 10 changées en gemmes Brilliant T4 deux niveaux plus bas.'],
    en: ['Combine Tier 3 gems of level 1 and 2 into level 3 or higher', 'Annihilation / Crimson Flame gems: levels 1 and 2 are removed; levels 3 to 10 become Tier 4 Brilliant gems two levels lower.'] },
  { id: 'brews', group: 'game', scope: 'char', src: 'gear',
    fr: ['Boire les potions d\'Aura de résonance et de bonus de repos', 'Aura of Resonance Recovery Brew et Rest Bonus Recovery Brew sont supprimées sans compensation, comme l\'Aura de résonance et le bonus de repos accumulés. Un nouveau système de repos est prévu.'],
    en: ['Drink Aura of Resonance and Rest Bonus Recovery Brews', 'Both brews are removed with no compensation, as are accumulated Aura of Resonance and Rest Bonus. A new rest system is planned.'] },
  { id: 'sand', group: 'game', scope: 'char', src: 'gear',
    fr: ['Écouler le Sand of Trial dans le Sablier de Haal', 'Sand of Trial est supprimé sans compensation.'],
    en: ['Use up Sand of Trial in Haal\'s Hourglass', 'Sand of Trial is removed with no compensation.'] },
  { id: 'bloodstones', group: 'game', scope: 'guild', src: 'gear',
    fr: ['Distribuer les Guild Bloodstones de la guilde', 'Celles que garde la guilde sont supprimées sans remplacement. Les Sylmael Bloodstones personnelles deviennent de l\'argent.'],
    en: ['Distribute the guild\'s Guild Bloodstones', 'Those held by the guild are removed with no replacement. Personal Sylmael Bloodstones become Silver.'] },
  { id: 'achievements', group: 'game', scope: 'char', src: 'gear',
    fr: ['Finir les succès voulus des contenus supprimés', 'Donjon du chaos, Portail du chaos, Ebony Cube, Primal Island (Kurzan Front est aussi supprimé). Les succès devenus impossibles passent en succès « Legacy ».'],
    en: ['Finish the achievements you want in removed content', 'Chaos Dungeon, Chaos Gate, Ebony Cube, Primal Island (Kurzan Front is removed too). Achievements that can no longer be earned become Legacy Achievements.'] },
  { id: 'powerpass', group: 'game', scope: 'account', src: 'gear',
    fr: ['Appliquer le Style Support du Powerpass', 'Le Style Support s\'arrête ; les ventes du Powerpass ont pris fin le 16 décembre 2026.'],
    en: ['Apply Powerpass Style Support', 'Style Support ends; Powerpass sales ended on December 16, 2026.'] },
  { id: 'mail', group: 'game', scope: 'char', src: 'dates',
    fr: ['Récupérer le courrier et l\'inventaire de produits', 'Le courrier en jeu n\'est pas transféré, ni les cadeaux gratuits non réclamés de l\'inventaire de produits. À faire avant la maintenance du 17 janvier PT.'],
    en: ['Claim mail and Product Inventory', 'In-game mail does not transfer, nor do unclaimed free gifts in the Product Inventory. Do it before the January 17 PT maintenance.'] },
  { id: 'stones', group: 'game', scope: 'char', src: 'gear',
    fr: ['Vérifier ses pierres d\'aptitude', 'Seule la pierre taillée au plus grand total de niveaux (au moins 4, deux gravures valides pour le rôle) règle les emplacements de gravure, d\'après son état au moment de la conversion. Détail plus bas.'],
    en: ['Check your ability stones', 'Only the faceted stone with the highest level total (at least 4, two engravings valid for the role) sets the engraving slots, from its state at conversion time. Details below.'] }
];
const P2_SCOPE = {
  char: ['sur chaque personnage', 'on each character'], roster: ['roster', 'roster'],
  account: ['compte', 'account'], guild: ['guilde', 'guild']
};

// Conversion de l'équipement par iLvl de la pièce (au-dessus de, jusqu'à) → [palier, rareté, raffinage, nouvel iLvl].
// Table de l'article du 4 décembre ; elle n'a pas de ligne Relique raffinage 0 / 1 ni Ancien 1, et s'arrête à 1800.
const P2_GEAR_ROWS = [
  [50, 100, 1, 'uncommon', 0, 100], [100, 150, 1, 'rare', 0, 150], [150, 200, 1, 'epic', 0, 200], [200, 250, 1, 'legendary', 0, 250],
  [250, 600, 2, 'common', 0, 600], [600, 700, 2, 'uncommon', 0, 700], [700, 800, 2, 'rare', 0, 800], [800, 900, 2, 'epic', 0, 900], [900, 1000, 2, 'legendary', 0, 1000],
  [1000, 1200, 3, 'common', 0, 1200], [1200, 1300, 3, 'uncommon', 0, 1300], [1300, 1400, 3, 'rare', 0, 1400], [1400, 1500, 3, 'epic', 0, 1500], [1500, 1600, 3, 'legendary', 0, 1600],
  [1600, 1675, 4, 'uncommon', 0, 1675], [1675, 1680, 4, 'uncommon', 1, 1680], [1680, 1685, 4, 'uncommon', 2, 1685], [1685, 1690, 4, 'uncommon', 3, 1690], [1690, 1695, 4, 'uncommon', 4, 1695],
  [1695, 1700, 4, 'rare', 0, 1700], [1700, 1705, 4, 'rare', 1, 1705], [1705, 1710, 4, 'rare', 2, 1710], [1710, 1715, 4, 'rare', 3, 1715], [1715, 1720, 4, 'rare', 4, 1720],
  [1720, 1725, 4, 'epic', 0, 1725], [1725, 1730, 4, 'epic', 1, 1730], [1730, 1735, 4, 'epic', 2, 1735], [1735, 1740, 4, 'epic', 3, 1740], [1740, 1745, 4, 'epic', 4, 1745],
  [1745, 1750, 4, 'legendary', 0, 1750], [1750, 1755, 4, 'legendary', 1, 1755], [1755, 1760, 4, 'legendary', 2, 1760], [1760, 1765, 4, 'legendary', 3, 1765], [1765, 1770, 4, 'legendary', 4, 1770],
  [1770, 1775, 4, 'relic', 2, 1785], [1775, 1780, 4, 'relic', 3, 1790], [1780, 1785, 4, 'relic', 4, 1795],
  [1785, 1790, 4, 'ancient', 0, 1800], [1790, 1795, 4, 'ancient', 2, 1810], [1795, 1800, 4, 'ancient', 3, 1815]
];
const P2_GRADES = {
  common: ['Commun', 'Common'], uncommon: ['Peu commun', 'Uncommon'], rare: ['Rare', 'Rare'], epic: ['Épique', 'Epic'],
  legendary: ['Légendaire', 'Legendary'], relic: ['Relique', 'Relic'], ancient: ['Ancien', 'Ancient']
};

// Pièces portées (slot du profil → clé) et ce que chacune donne en plus à la conversion
const P2_PIECES = [['weapon', 'weapon'], ['head', 'head'], ['shoulder', 'shoulder'], ['upper_body', 'chest'], ['lower_body', 'pants'], ['hand', 'gloves']];
const P2_PIECE_NAMES = {
  weapon: ['Arme', 'Weapon'], head: ['Casque', 'Helm'], shoulder: ['Épaulières', 'Pauldrons'], chest: ['Plastron', 'Chestpiece'],
  pants: ['Pantalon', 'Pants'], gloves: ['Gants', 'Gloves']
};
const P2_GIVES = {
  weapon: ['brassard, ceinture, Halidom, Sigil, bracelet', 'vambraces, belt, Halidom, Sigil, bracelet'],
  head: ['collier', 'necklace'], shoulder: ['boucle d\'oreille', 'earring'], chest: ['boucle d\'oreille', 'earring'],
  pants: ['anneau', 'ring'], gloves: ['anneau', 'ring']
};

// Pierres d'aptitude : niveaux des deux gravures (9/7 = 3 + 2, la table s'arrête à 4 + 4 = 10/10) → emplacements améliorés
const P2_STONE_TABLE = {
  '2+2': { slots: 1, level: 3 }, '3+1': { slots: 1, level: 5 }, '4+1': { slots: 2, level: 7 }, '3+2': { slots: 2, level: 7 },
  '4+2': { slots: 3, level: 7 }, '3+3': { slots: 4, level: 7 }, '4+3': { slots: 5, level: 7 }, '4+4': { slots: 5, level: 7, extra: true }
};
const P2_VALID_DPS = new Set(['awakening', 'master brawler', 'ambush master', 'master\'s tenacity', 'raid captain', 'mp efficiency increase',
  'barricade', 'broken bone', 'all-out attack', 'super charge', 'sight focus', 'adrenaline', 'stabilized status', 'disrespect',
  'ether predator', 'keen blunt weapon', 'grudge', 'cursed doll', 'precise dagger', 'mass increase', 'propulsion', 'hit master']);
const P2_VALID_SUPPORT = new Set(['awakening', 'drops of ether', 'vital point hit', 'magick stream', 'crushing fist', 'crisis evasion',
  'expert', 'spirit absorption', 'heavy armor', 'max mp increase', 'explosive expert']);

// Parchemins d'infusion des bijoux T4 (grade 1 = le meilleur)
const P2_SCROLL_TABLES = [
  { fr: 'Ancien : collier, boucles et anneaux DPS ; collier et anneaux support', en: 'Ancient: DPS necklace, earrings and rings; support necklace and rings',
    rows: [['High / High / High', 1], ['High / High / Mid', 2], ['High / High', 3], ['High-Mid / Mid-High', 4], ['High-Low / Low-High', 5], ['Mid-Mid ou moins|Mid-Mid or lower', 6]] },
  { fr: 'Ancien : boucles d\'oreilles support', en: 'Ancient: support earrings',
    rows: [['High / High / High (PV max)|High / High / High (Max HP)', 2], ['High / High / High (bouclier / soin des alliés)|High / High / High (party shield / recovery)', 3], ['High / High / Mid', 4], ['High / High', 5], ['High / Mid ou moins|High / Mid or lower', 6]] },
  { fr: 'Relique : collier et anneaux support', en: 'Relic: support necklace and rings', rows: [['High / High', 5]] }
];

const P2_STORE_KEY = 'lostark_part2_checklist';
const p2t = (fr, en) => (isEnLang() ? en : fr);
const p2pick = pair => (isEnLang() ? pair[1] : pair[0]);
const p2split = s => (s.includes('|') ? p2pick(s.split('|')) : s);

function p2LoadChecks() {
  try { const o = JSON.parse(lsGet(P2_STORE_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
}
function p2SaveChecks(o) { lsSet(P2_STORE_KEY, JSON.stringify(o)); }

function p2Items(c) {
  const raw = (c && c.rawProfile) || c || {};
  return raw.rawItems || (raw.loadout && raw.loadout.items) || (c && c.loadout && c.loadout.items) || [];
}

// iLvl d'une pièce : Serka (ID 13462…) 1675 + 5 × affinage ; Aegir (13461…, 13451…) 1590 + 5 × affinage + avancé.
// Autre ID (arme sidérale…) : null, la pièce n'est pas chiffrée.
function p2PieceIlvl(it) {
  const d = (it && it.data) || {};
  if (d.honing === undefined) return null;
  const id = String(it.id || '');
  if (id.startsWith('13462')) return { set: 'serka', honing: d.honing, adv: 0, ilvl: 1675 + 5 * d.honing };
  if (id.startsWith('13461') || id.startsWith('13451')) {
    const adv = d.advancedHoning || 0;
    return { set: 'aegir', honing: d.honing, adv, ilvl: 1590 + 5 * d.honing + adv };
  }
  return null;
}

function p2GearRow(ilvl) {
  return P2_GEAR_ROWS.find(r => ilvl > r[0] && ilvl <= r[1]) || null;
}

// Conversion des 6 pièces portées, avec la ligne qu'atteindrait un affinage de plus avant la maintenance
function part2GearConversion(c) {
  const items = p2Items(c);
  const pieces = P2_PIECES.map(([slot, key]) => {
    const it = items.find(i => i && i.slot === slot);
    const cur = it ? p2PieceIlvl(it) : null;
    const row = cur ? p2GearRow(cur.ilvl) : null;
    let next = null;
    if (cur && cur.honing < 25) {
      const nRow = p2GearRow(cur.ilvl + 5);
      if (nRow && row) next = { ilvl: cur.ilvl + 5, row: nRow, delta: nRow[5] - row[5] };
    }
    return { key, present: !!it, cur, row, next };
  });
  const bracerIt = items.find(i => i && i.slot === 'bracer');
  const bracer = bracerIt && bracerIt.data && bracerIt.data.honing !== undefined ? { honing: bracerIt.data.honing } : null;
  const known = pieces.filter(p => p.cur);
  const raw = (c && c.rawProfile) || {};
  const profIlvl = raw.loadout && raw.loadout.itemLevel;
  const avg = known.length === 6 ? known.reduce((s, p) => s + p.cur.ilvl, 0) / 6 : null;
  return { pieces, bracer, avg, profIlvl, coherent: avg !== null && profIlvl > 0 && Math.abs(avg - profIlvl) <= 0.05 };
}

// Conversion de la pierre portée : gravures valides pour le rôle, niveaux (0 à 4), ligne de la table
function part2StoneConversion(c, isSupport) {
  const st = typeof getAbilityStone === 'function' ? getAbilityStone(c) : null;
  if (!st) return null;
  const [a, b] = st.positives;
  const keys = [a.key, b.key];
  const allIn = set => keys.every(k => set.has(k));
  const valid = isSupport ? (allIn(P2_VALID_SUPPORT) || allIn(P2_VALID_DPS)) : allIn(P2_VALID_DPS);
  const lv = [a.level, b.level].sort((x, y) => y - x);
  const faceted = (a.nodes || 0) + (b.nodes || 0) > 0;
  const total = lv[0] + lv[1];
  const res = valid && total >= 4 ? P2_STONE_TABLE[`${lv[0]}+${lv[1]}`] || null : null;
  return { st, a, b, valid, faceted, total, split: `${lv[0]}+${lv[1]}`, res };
}

// Gemmes portées : T4 (PA de base sur l'effet stat 150) → Brilliant au même niveau ; T3 (6502…, sans PA) → 2 niveaux plus bas
function part2GemConversion(c) {
  const raw = (c && c.rawProfile) || {};
  const gems = (raw.loadout && raw.loadout.gems) || [];
  const t4 = {}, t3 = {};
  let t4Low = 0;
  gems.forEach(g => {
    const ap = (g.effects || []).find(e => e.type === 2 && e.id === 150);
    if (ap) {
      const lvl = typeof GEM_AP_BY_VALUE !== 'undefined' ? GEM_AP_BY_VALUE[ap.value] : undefined;
      if (lvl) t4[lvl] = (t4[lvl] || 0) + 1; else t4Low++;
    } else if (String(g.id).startsWith('6502')) {
      const lvl = Math.floor((g.id % 1000) / 10);
      if (lvl >= 1 && lvl <= 10) t3[lvl] = (t3[lvl] || 0) + 1;
    }
  });
  return { t4, t3, t4Low, count: gems.length };
}

function p2Countdown(now) {
  const day = 86400000;
  if (now < P2_MAINT_UTC) {
    const d = Math.ceil((P2_MAINT_UTC - now) / day);
    return p2t(`Maintenance de transition dans ${d} jour${d > 1 ? 's' : ''}`, `Transition maintenance in ${d} day${d > 1 ? 's' : ''}`);
  }
  if (now < P2_REOPEN_UTC + day) return p2t('Maintenance de transition en cours ou imminente', 'Transition maintenance under way or about to start');
  return p2t('La Part 2 est appliquée : les calculs des autres onglets datent d\'avant la Part 2', 'Part 2 is live: the other tabs still compute pre-Part 2 systems');
}

function p2FmtDate(d, isEn) {
  const loc = isEn ? 'en-US' : 'fr-FR';
  const date = new Date(d.utc);
  if (d.label) return p2pick([d.label.fr, d.label.en]);
  if (d.dateOnly) return date.toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const local = date.toLocaleString(loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
  return `${p2pick([d.pt.fr, d.pt.en])} <span class="belg-dim">(${escapeHtml(local)})</span>`;
}

function p2SrcLink(key) {
  const s = P2_SRC[key];
  return `<a href="${s.url}" target="_blank" rel="noopener" class="p2-src">${p2t('source', 'source')}</a>`;
}

function p2PieceLabel(cur, isEn) {
  if (!cur) return '—';
  const set = cur.set === 'serka' ? 'Serka' : 'Aegir';
  const adv = cur.set === 'aegir' && cur.adv ? (isEn ? `, adv. ${cur.adv}` : `, avancé ${cur.adv}`) : '';
  return `${set} +${cur.honing}${adv} <span class="belg-dim">·</span> <span class="p2-num">${cur.ilvl}</span>`;
}
function p2RowLabel(row) {
  if (!row) return '—';
  return `T${row[2]} ${p2pick(P2_GRADES[row[3]])}, ${p2t('raffinage', 'refine')} ${row[4]} <span class="belg-dim">·</span> <span class="p2-num">${row[5]}</span>`;
}

function p2StoneText(sc, kits) {
  if (!sc) return p2t('Aucune pierre lisible sur le profil.', 'No readable stone on the profile.');
  const eng = e => `${escapeHtml(isEnLang() ? e.en : e.fr)} ${e.nodes} <span class="belg-dim">(${p2t('niv.', 'lv.')} ${e.level})</span>`;
  let h = `<p class="p2-line">${p2t('Pierre portée : ', 'Equipped stone: ')}${eng(sc.a)} · ${eng(sc.b)}</p>`;
  let verdict;
  if (!sc.faceted) verdict = p2t('Pierre non taillée : changée en Powder of Transcendence.', 'Unfaceted stone: replaced with Powder of Transcendence.');
  else if (!sc.valid) verdict = p2t('Gravures non valides pour ton rôle : la pierre ne règle aucun emplacement et devient de la Powder of Transcendence.', 'Engravings not valid for your role: the stone sets no slot and becomes Powder of Transcendence.');
  else if (sc.res) verdict = `${p2t('Niveaux', 'Levels')} ${sc.split} = ${sc.total}${p2t(' : ', ': ')}<strong>${sc.res.slots} ${p2t(sc.res.slots > 1 ? 'emplacements de gravure améliorés' : 'emplacement de gravure amélioré', sc.res.slots > 1 ? 'engraving slots upgraded' : 'engraving slot upgraded')}, ${p2t('niveau', 'level')} ${sc.res.level}</strong>${sc.res.extra ? p2t(', plus des objets en plus (non précisés)', ', plus extra items (not specified)') : ''}.`;
  else if (sc.total < 4) verdict = p2t(`Niveaux ${sc.split} = ${sc.total} : moins de 4, aucun emplacement réglé (l'article ne dit pas ce que devient la pierre).`, `Levels ${sc.split} = ${sc.total}: under 4, no slot set (the article does not say what the stone becomes).`);
  else verdict = p2t(`Niveaux ${sc.split} : combinaison absente de la table de l'article.`, `Levels ${sc.split}: combination missing from the article's table.`);
  h += `<p class="p2-line">${verdict}</p>`;
  if (sc.valid && sc.res && sc.res.slots < 5) {
    const better = Object.entries(P2_STONE_TABLE).filter(([, r]) => r.slots > sc.res.slots || (r.slots === sc.res.slots && r.level > sc.res.level));
    if (better.length) h += `<p class="belg-note">${p2t('Combinaisons qui donnent plus : ', 'Combinations that give more: ')}${better.map(([k, r]) => `${k} → ${r.slots} × ${p2t('niv.', 'lv.')} ${r.level}`).join(' · ')}.</p>`;
  }
  if (kits > 0) h += `<p class="belg-note">${p2t(`Tu as noté ${kits} kit${kits > 1 ? 's' : ''} de réglage des gravures : ils deviennent de la « Sacred Transcendent Powder » (Ancien).`, `You noted ${kits} Stone Engraving Setting Kit${kits > 1 ? 's' : ''}: they become Ancient "Sacred Transcendent Powder".`)}</p>`;
  h += `<p class="belg-note">${p2t('Seule la meilleure pierre taillée du personnage compte : si une pierre de ton inventaire a un plus grand total, c\'est elle. Les malus ne comptent pas. Les autres pierres valides donnent des matériaux d\'emplacement de bijou (5 niveaux ou plus) ou de la Powder of Transcendence (4 niveaux).', 'Only the character\'s best faceted stone counts: if a stone in your inventory has a higher total, that one is used. Reduction effects do not count. Other valid stones give accessory slot growth materials (5 levels or more) or Powder of Transcendence (4 levels).')}</p>`;
  return h;
}

function p2GemText(g) {
  if (!g || !g.count) return p2t('Aucune gemme lisible sur le profil.', 'No readable gem on the profile.');
  const lvls = o => Object.keys(o).map(Number).sort((a, b) => b - a).map(l => `${o[l]} × ${p2t('niv.', 'lv.')} ${l}`).join(', ');
  const parts = [];
  if (Object.keys(g.t4).length || g.t4Low) {
    parts.push(`${p2t('Gemmes T4 : ', 'Tier 4 gems: ')}${lvls(g.t4)}${g.t4Low ? `${Object.keys(g.t4).length ? ', ' : ''}${g.t4Low} ${p2t('sous le niv. 6', 'below lv. 6')}` : ''} → ${p2t('Brilliant au même niveau', 'Brilliant at the same level')}.`);
  }
  if (Object.keys(g.t3).length) {
    const lost = Object.keys(g.t3).map(Number).filter(l => l <= 2).reduce((s, l) => s + g.t3[l], 0);
    parts.push(`${p2t('Gemmes T3 : ', 'Tier 3 gems: ')}${lvls(g.t3)} → ${p2t('Brilliant deux niveaux plus bas', 'Brilliant two levels lower')}${lost ? p2t(` ; ${lost} supprimée${lost > 1 ? 's' : ''} (niv. 1-2)`, `; ${lost} removed (lv. 1-2)`) : ''}.`);
  }
  return parts.map(p => `<p class="p2-line">${p}</p>`).join('');
}

function renderPart2Tab() {
  const el = document.getElementById('p2Body');
  if (!el) return;
  const isEn = isEnLang();
  const now = Date.now();
  const checks = p2LoadChecks();
  let h = '';

  // 1. Dates
  h += `<div class="belg-panel p2-panel"><h3>${p2t('Dates clés', 'Key dates')} <span class="p2-countdown">${escapeHtml(p2Countdown(now))}</span></h3>
    <table class="market-table p2-table p2-dates"><tbody>`;
  P2_DATES.forEach(d => {
    const past = d.utc + (d.dateOnly ? 86400000 : 0) <= now;
    h += `<tr class="${past ? 'p2-past' : ''}"><td class="p2-date">${p2FmtDate(d, isEn)}</td><td>${escapeHtml(p2pick([d.fr, d.en]))}${past ? ` <span class="belg-dim">· ${p2t('passé', 'past')}</span>` : ''}</td><td>${p2SrcLink(d.src)}</td></tr>`;
  });
  h += `</tbody></table>
    <p class="belg-note">${p2t('Heures PT converties en heure locale du navigateur. Amazon Games cède l\'édition du jeu en Occident à Smilegate ; personnages, objets et devises sont transférés, Steam reste (STOVE s\'ajoute), noms des serveurs et des régions inchangés.', 'PT times converted to your browser\'s local time. Amazon Games hands publishing of Lost Ark in the West to Smilegate; characters, items and currencies transfer, Steam stays (STOVE is added), server and region names stay the same.')}</p></div>`;

  // 2. Check-list
  const done = P2_CHECKLIST.filter(i => checks[i.id]).length;
  h += `<div class="belg-panel p2-panel"><h3>${p2t('Check-list avant la maintenance', 'Checklist before the maintenance')} <span class="p2-progress">${done} / ${P2_CHECKLIST.length}</span>
    <button type="button" class="belg-quick-btn p2-reset" data-p2-reset>${p2t('Tout décocher', 'Uncheck all')}</button></h3>`;
  [['shop', p2t('Avant la fermeture de la boutique (13 janvier, 00:00 PT)', 'Before the store closes (January 13, 12:00 am PT)')],
   ['game', p2t('Avant la maintenance (17 janvier PT / 18 janvier UTC)', 'Before the maintenance (January 17 PT / January 18 UTC)')]].forEach(([g, title]) => {
    h += `<h4 class="p2-group">${title}</h4><ul class="p2-check">`;
    P2_CHECKLIST.filter(i => i.group === g).forEach(i => {
      const [t, why] = p2pick([i.fr, i.en]);
      h += `<li class="${checks[i.id] ? 'p2-done' : ''}"><label><input type="checkbox" data-p2-check="${i.id}"${checks[i.id] ? ' checked' : ''}>
        <span class="p2-check-body"><span class="p2-check-title">${escapeHtml(t)}</span> <span class="belg-st">${escapeHtml(p2pick(P2_SCOPE[i.scope]))}</span>
        <span class="p2-check-why">${escapeHtml(why)} ${p2SrcLink(i.src)}</span></span></label></li>`;
    });
    h += `</ul>`;
  });
  h += `<p class="belg-note">${p2t('Coches enregistrées dans ce navigateur seulement.', 'Ticks are saved in this browser only.')}</p></div>`;

  // 3. Personnage actif
  const c = getCurrentActiveCharacter();
  if (!c) {
    h += `<div class="belg-panel p2-panel"><p class="belg-empty">${p2t('Importe un personnage pour voir la conversion de son équipement, de sa pierre et de ses gemmes.', 'Import a character to see how its gear, stone and gems convert.')}</p></div>`;
  } else {
    const isSupport = (typeof detectCharacterRole === 'function' ? detectCharacterRole(c) : (c.role || state.role)) === 'support';
    const gc = part2GearConversion(c);
    h += `<div class="belg-panel p2-panel"><h3>${p2t('Conversion de l\'équipement porté', 'Conversion of the equipped gear')} <span class="belg-dim">${escapeHtml(c.name)}</span></h3>
      <div class="p2-scroll"><table class="market-table p2-table p2-wide"><thead><tr><th>${p2t('Pièce', 'Piece')}</th><th>${p2t('Actuel', 'Now')}</th><th>${p2t('Après la conversion', 'After conversion')}</th>
      <th>${p2t('Avec +1 avant la maintenance', 'With +1 before the maintenance')}</th><th>${p2t('Donne aussi', 'Also gives')}</th></tr></thead><tbody>`;
    gc.pieces.forEach(p => {
      let next = '—';
      if (p.next) next = `<span class="p2-num">${p.next.ilvl}</span> → ${p2RowLabel(p.next.row)} <span class="${p.next.delta > 5 ? 'p2-jump' : 'belg-dim'}">(+${p.next.delta})</span>`;
      else if (p.cur && p.cur.honing >= 25) next = `<span class="belg-dim">+25</span>`;
      h += `<tr><td>${p2pick(P2_PIECE_NAMES[p.key])}</td><td>${p.present ? p2PieceLabel(p.cur, isEn) : '—'}</td><td>${p2RowLabel(p.row)}</td><td>${next}</td><td class="belg-dim">${p2pick(P2_GIVES[p.key])}</td></tr>`;
    });
    h += `</tbody></table></div>`;
    const weapon = gc.pieces[0];
    let note = p2t('L\'affinage de chaque pièce est conservé sur son emplacement, l\'énergie de l\'artisan aussi. ', 'Each piece keeps its honing level on its slot, and its Artisan\'s Energy. ');
    note += gc.bracer ? p2t(`Brassard : garde son affinage (+${gc.bracer.honing}), rareté et raffinage d'après l'iLvl de l'arme. `, `Vambraces: keep their honing (+${gc.bracer.honing}); grade and refine follow the weapon's item level. `) : '';
    note += p2t('Ceinture : nouvel emplacement, rareté d\'après l\'arme, affinage à 0. ', 'Belt: new slot, grade from the weapon, honing starts at 0. ');
    note += p2t('Les bijoux sont donnés d\'après la pièce de plus haut iLvl de chaque emplacement (ici la pièce portée). ', 'Accessories are granted from the highest item level piece of each slot (here, the equipped one). ');
    note += p2t('Colonne +1 : iLvl et conversion après un affinage de plus ; un écart au-dessus de +5 marque un palier de la table. Les matériaux T4 ne sont pas perdus : fusion, pierres de destruction / gardien et souffles deviennent des matériaux de la Part 2 à un taux fixe (même effet) ; pierres de saut, éclats du destin et matériaux d\'affinage spécial deviennent des jetons d\'échange. Les taux ne sont pas publiés.', '+1 column: item level and conversion after one more honing step; a jump above +5 marks a step of the table. Tier 4 materials are not lost: fusion materials, destruction / guardian stones and breaths become Part 2 materials at a set ratio (same effect); leapstones, destiny shards and special honing materials become exchange tokens. Ratios are not published.');
    h += `<p class="belg-note">${note}</p>`;
    if (gc.avg !== null && !gc.coherent) h += `<p class="belg-note p2-warn">${p2t(`iLvl recalculé (${gc.avg.toFixed(2)}) différent du profil (${Number(gc.profIlvl).toFixed(2)}) : une pièce n'est peut-être pas lue correctement.`, `Recomputed item level (${gc.avg.toFixed(2)}) differs from the profile (${Number(gc.profIlvl).toFixed(2)}): a piece may be misread.`)}</p>`;
    if (weapon.present && !weapon.cur) h += `<p class="belg-note p2-warn">${p2t('Arme non reconnue (arme sidérale ?) : voir les tables de l\'arme sidérale dans l\'article.', 'Weapon not recognized (Sidereal Weapon?): see the Sidereal Weapon tables in the article.')} ${p2SrcLink('gear')}</p>`;

    const kits = typeof getStoneKits === 'function' ? getStoneKits(c) : 0;
    h += `<div class="belg-grid p2-grid"><div><h4 class="p2-group">${p2t('Pierre d\'aptitude', 'Ability stone')} <span class="belg-dim">${isSupport ? 'support' : 'DPS'}</span></h4>${p2StoneText(part2StoneConversion(c, isSupport), kits)}</div>
      <div><h4 class="p2-group">${p2t('Gemmes portées', 'Equipped gems')}</h4>${p2GemText(part2GemConversion(c))}
      <p class="belg-note">${p2t('Toutes les gemmes quittent les compétences et vont dans le stockage partagé du roster ; une gemme échangeable peut servir à plusieurs personnages à la fois, une gemme liée reste à son personnage. Les presets de gemmes disparaissent (extensions remboursées).', 'All gems are unequipped and moved to the roster\'s shared storage; a tradable gem can be used by several characters at once, a bound gem stays with its owner. Gem presets are removed (expansions refunded).')}</p></div></div>`;
    h += `</div>`;

    // 4. Roster
    const roster = getActiveRosterList();
    if (roster.length > 1) {
      h += `<div class="belg-panel p2-panel"><h3>${p2t('Roster', 'Roster')}</h3><div class="p2-scroll"><table class="market-table p2-table p2-wide"><thead><tr>
        <th>${p2t('Personnage', 'Character')}</th><th>${p2t('Arme après conversion', 'Weapon after conversion')}</th><th>${p2t('Armures après conversion', 'Armor after conversion')}</th><th>${p2t('Pierre portée', 'Equipped stone')}</th></tr></thead><tbody>`;
      roster.forEach(rc => {
        const role = (typeof detectCharacterRole === 'function' ? detectCharacterRole(rc) : rc.role) === 'support';
        const g = part2GearConversion(rc);
        const arm = g.pieces.slice(1).filter(p => p.row).map(p => p.row[5]);
        const sc = part2StoneConversion(rc, role);
        let stone = '—';
        if (sc) stone = `${sc.a.nodes}/${sc.b.nodes} → ${!sc.faceted || !sc.valid ? 'Powder' : sc.res ? `${sc.res.slots} × ${p2t('niv.', 'lv.')} ${sc.res.level}` : p2t('aucun', 'none')}`;
        h += `<tr><td>${escapeHtml(rc.name)} <span class="belg-dim">${escapeHtml(rc.className || '')}${role ? ' · support' : ''}</span></td>
          <td>${p2RowLabel(g.pieces[0].row)}</td>
          <td class="p2-num">${arm.length ? (Math.min(...arm) === Math.max(...arm) ? arm[0] : `${Math.min(...arm)}–${Math.max(...arm)}`) : '—'}</td><td>${stone}</td></tr>`;
      });
      h += `</tbody></table></div><p class="belg-note">${p2t('Profils du roster tels qu\'enregistrés : réactualise-les pour un état à jour.', 'Roster profiles as saved: refresh them for an up-to-date state.')}</p></div>`;
    }
  }

  // 5. À savoir
  h += `<div class="belg-panel p2-panel"><h3>${p2t('À savoir', 'Good to know')}</h3><ul class="p2-facts">`;
  const facts = [
    [p2t('Bijoux T4 Ancien (points d\'Éclairage au maximum de la rareté, qualité 67 ou plus, effets valides) : changés en parchemins d\'infusion du même emplacement, grade 1 à 6 d\'après les effets ; ils gardent leurs échanges restants. Sinon : Luminous Gem Shards selon le raffinage (quantités non publiées). Bijoux T3 et moins : supprimés.', 'Tier 4 Ancient accessories (Enlightenment points at the grade\'s maximum, quality 67 or more, valid effects): replaced with Magick Infusion Scrolls of the same slot, grade 1 to 6 from the effects; they keep their remaining trades. Otherwise: Luminous Gem Shards by refine level (amounts not published). Tier 3 and lower: removed.'), 'gear'],
    [p2t('Qualité, affinage avancé et affinage spécial supprimés. Les matériaux de qualité deviennent des jetons d\'échange, plus des jetons selon la qualité de la meilleure pièce de chaque emplacement (quantités non publiées).', 'Quality, Advanced Honing and Special Honing are removed. Quality materials become exchange tokens, plus extra tokens based on the best-quality piece of each slot (amounts not published).'), 'gear'],
    [p2t('Gravures : rareté de base Relique, livres Légendaires inutilisables. Pierres d\'aptitude et taille supprimées : chaque emplacement de gravure s\'améliore directement.', 'Engravings: base grade becomes Relic, Legendary engraving recipes can no longer be used. Ability stones and faceting are removed: each engraving slot is upgraded directly.'), 'gear'],
    [p2t('Gemmes Radiant : 3 gemmes Brilliant niv. 10 → 1 Radiant niv. 1 ; 2 Radiant de même niveau → 1 du niveau suivant. Gemmes niv. 8 des packs payants et du Paradis : choix entre une niv. 8 liée et une niv. 7 échangeable.', 'Radiant gems: 3 level 10 Brilliant gems → 1 level 1 Radiant; 2 Radiant gems of the same level → 1 of the next level. Level 8 gems from paid packs and Paradise: choice between a bound level 8 and a tradable level 7.'), 'gear'],
    [p2t('Karma supprimé (jetons d\'échange selon le niveau atteint, à partir du niv. 22), Évolution et Bond de l\'Ark Passive supprimés, runes supprimées. Domination, Endurance et Expertise deviennent en partie Prowess.', 'Karma is removed (exchange tokens by level reached, from level 22), Ark Passive Evolution and Leap are removed, skill runes are removed. Domination, Endurance and Expertise partly become Prowess.'), 'gear'],
    [p2t('Hôtel des ventes supprimé : toutes les annonces de l\'Hôtel des ventes et du Market sont annulées, les objets rendus par courrier (en objets de remplacement) ou supprimés selon leur type. Les gemmes passent au Market.', 'Auction House removed: all Auction House and Market listings are cancelled, items are returned by mail (as replacement items) or removed depending on type. Gems become tradable on the Market.'), 'gear'],
    [p2t('Or : Kayangel, la Tour d\'ivoire, les raids de Légion, de Kazeros et les raids épiques ne donnent plus d\'or ; contenu de fin : raids de l\'ombre Serca et Belgardin, Horizon Cathedral. Au-delà des 6 personnages rémunérés, l\'or est lié au personnage.', 'Gold: Kayangel, Ivory Tower, Legion, Kazeros and Epic raids no longer give gold; end content: Serca and Belgardin shadow raids, Horizon Cathedral. Beyond the 6 gold earners, gold is character-bound.'), 'gear'],
    [p2t('Azena\'s Blessing (par personnage, 550 RC) donnera Force / Dextérité / Intelligence +6 000 et PV max +12 000 ; l\'Aura cristalline devient Arkia\'s Blessing (par roster, 770 Blue Crystals ou 13,99 USD).', 'Azena\'s Blessing (per character, 550 RC) will give Strength / Dexterity / Intelligence +6,000 and Max HP +12,000; Crystalline Aura becomes Arkia\'s Blessing (per roster, 770 Blue Crystals or USD 13.99).'), 'shop']
  ];
  facts.forEach(([t, s]) => { h += `<li>${escapeHtml(t)} ${p2SrcLink(s)}</li>`; });
  h += `</ul><h4 class="p2-group">${p2t('Grade des parchemins d\'infusion (bijoux T4)', 'Magick Infusion Scroll grade (Tier 4 accessories)')}</h4><div class="p2-scroll-grid">`;
  P2_SCROLL_TABLES.forEach(tb => {
    h += `<table class="market-table p2-table p2-mini"><thead><tr><th>${escapeHtml(p2pick([tb.fr, tb.en]))}</th><th class="market-num">Grade</th></tr></thead><tbody>`;
    tb.rows.forEach(([k, g]) => { h += `<tr><td>${escapeHtml(p2split(k))}</td><td class="market-num">${g}</td></tr>`; });
    h += `</tbody></table>`;
  });
  h += `</div><p class="belg-note">${p2t('La 3e ligne ne compte que pour High / High / High et High / High / Mid. Liste des effets valides par bijou et par rôle : voir l\'article.', 'The 3rd line only counts for High / High / High and High / High / Mid. Valid effects per accessory and role: see the article.')} ${p2SrcLink('gear')}</p></div>`;

  h += `<p class="belg-sources">${p2t('Sources (Amazon Games) : ', 'Sources (Amazon Games): ')}${Object.values(P2_SRC).map(s => `<a href="${s.url}" target="_blank" rel="noopener">${escapeHtml(s.title)}</a> (${s.date})`).join(' · ')}. ${p2t('Les articles préviennent que les détails peuvent changer avant la sortie.', 'The articles warn that details may change before release.')}</p>`;
  el.innerHTML = h;
}

function initPart2Tab() {
  const el = document.getElementById('p2Body');
  if (!el) return;
  el.addEventListener('change', e => {
    const box = e.target.closest('[data-p2-check]');
    if (!box) return;
    const o = p2LoadChecks();
    if (box.checked) o[box.getAttribute('data-p2-check')] = true; else delete o[box.getAttribute('data-p2-check')];
    p2SaveChecks(o);
    renderPart2Tab();
  });
  el.addEventListener('click', e => {
    if (!e.target.closest('[data-p2-reset]')) return;
    p2SaveChecks({});
    renderPart2Tab();
  });
  renderPart2Tab();
}
