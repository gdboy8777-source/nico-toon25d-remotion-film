/**
 * Cast for «E se diventassi il ragazzo più attraente della scuola… per 7 giorni?»
 * Original characters built on the existing Look rig (no new renderer code).  Registered into LOOKS at import time.
 *
 * Identity lock (storyboard §1): nicoDopo shares skin, wardrobe base (muted blue hoodie + backpack), pants and hair COLOUR with
 * nico; only the hair silhouette is refined (curl -> swoop) — a visual refinement, not a recast.
 */
import {LOOKS, CHAR_OPTS} from '../style/characterCanvas';
import type {Look} from '../style/characterCanvas';

const SKIN = '#e0b08c';

export const NICO_LOOKS: Record<string, Look> = {
  // protagonist, before / after
  nico: {skin: SKIN, hair: 'bob', hairColor: '#2e211c', top: 'hoodie', topColor: '#4a5d73', pants: '#2b2d3d', backpack: true},
  nicoDopo: {skin: SKIN, hair: 'swoop', hairColor: '#2e211c', top: 'hoodie', topColor: '#4a5d73', pants: '#2b2d3d', backpack: true},
  // Sofia: polished, plum jacket, long chestnut hair
  sofia: {skin: '#e8bf9c', hair: 'long', hairColor: '#4a2a22', top: 'jacket', topColor: '#8a3f5c', inner: '#efe6d2', pants: '#2d3b55', female: true, blush: true},
  // Leo: relaxed, ochre hoodie, short spiky hair, freckles
  leo: {skin: '#d9a982', hair: 'spiky', hairColor: '#1c1a1f', top: 'hoodie', topColor: '#a07a3c', pants: '#2a2f45', freckles: true},
  // Lorenzo: controlled, black bomber, swept hair, light shirt
  lorenzo: {skin: '#e3b894', hair: 'swoop', hairColor: '#14111a', top: 'jacket', topColor: '#1d1d28', inner: '#d8d4e0', pants: '#1f2330'},
  // first-year student: smaller, glasses, sage sweater, backpack — clearly NOT a second Nico
  primoAnno: {skin: '#dcae88', hair: 'swoop', hairColor: '#7a5636', top: 'sweater', topColor: '#6f8a6a', pants: '#3a3f55', glasses: true, backpack: true, size: 0.9},
  // Sofia's friends / schoolgirls
  amica1: {skin: '#e6bd99', hair: 'bun', hairColor: '#6a3a2a', top: 'cardigan', topColor: '#c27a5a', inner: '#efe6d2', pants: '#2d3b55', female: true, blush: true},
  amica2: {skin: '#d8a984', hair: 'bob', hairColor: '#1f1a2e', top: 'sweater', topColor: '#5a6ab8', pants: '#3a4a6a', female: true, blush: true},
  ragazza1: {skin: '#e8c1a0', hair: 'long', hairColor: '#c9a35a', top: 'sweater', topColor: '#8aa05a', pants: '#3a4a6a', female: true, blush: true},
  ragazza2: {skin: '#dcb08c', hair: 'bob', hairColor: '#2d2433', top: 'cardigan', topColor: '#7a58a8', inner: '#e8e0d8', pants: '#2d3b55', female: true, blush: true},
  matteo: {skin: '#d9a982', hair: 'spiky', hairColor: '#3a2318', top: 'shirt', topColor: '#3f6f6a', pants: '#2a2f45'},
};

/** background teens (small groups of 2-3, never a row of clones) */
export const TEEN_EXTRAS: Record<string, Look> = {
  tx1: {hair: 'curl', hairColor: '#2a2438', top: 'hoodie', topColor: '#7a4a58', pants: '#2b2d3d', backpack: true},
  tx2: {hair: 'long', hairColor: '#3a2318', top: 'jacket', topColor: '#3f6a6a', inner: '#e8e0d8', pants: '#2d3b55', female: true, blush: true},
  tx3: {hair: 'swoop', hairColor: '#4a3022', top: 'shirt', topColor: '#6a7ab0', pants: '#2a2f45'},
  tx4: {hair: 'bun', hairColor: '#17141f', top: 'sweater', topColor: '#b0654a', pants: '#3a4a6a', female: true, blush: true},
  tx5: {hair: 'spiky', hairColor: '#17141f', top: 'hoodie', topColor: '#5a5f78', pants: '#2b2d3d', backpack: true},
  tx6: {hair: 'bob', hairColor: '#6b4a2e', top: 'cardigan', topColor: '#8c6aa8', inner: '#efe6d2', pants: '#2d3b55', female: true, blush: true},
  tx7: {hair: 'curl', hairColor: '#1f1a1e', top: 'sweater', topColor: '#4f7a5a', pants: '#3a3f55', glasses: true},
  tx8: {hair: 'long', hairColor: '#8a4a2a', top: 'jacket', topColor: '#a05a6a', inner: '#e8e0d8', pants: '#2d3b55', female: true, blush: true},
};
export const TEEN_POOL = Object.keys(TEEN_EXTRAS);

let done = false;
/** idempotent: safe to call from Root, the composition and the QA stills */
export function registerNicoLooks() {
  if (done) return;
  Object.assign(LOOKS, NICO_LOOKS, TEEN_EXTRAS);
  CHAR_OPTS.grounded = true;
  done = true;
}
registerNicoLooks();
