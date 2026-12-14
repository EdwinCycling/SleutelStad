import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('donkere spelpanelen bepalen expliciet een lichte tekstkleur',async()=>{
  const css=await readFile(new URL('./dist/style.css',import.meta.url),'utf8');
  assert.match(css,/#hud \.metrics,\s*#bar,\s*#toast\s*\{[^}]*color:\s*var\(--ss-text,\s*#fff8e9\)/);
});

test('smalle stads-HUD kan de lange Mijn stad-knop binnen beeld houden',async()=>{
  const css=await readFile(new URL('./dist/style.css',import.meta.url),'utf8');
  assert.match(css,/@media\s*\(max-width:\s*820px\)[\s\S]*#hud \.metrics \.ss-city-entry\s*\{[^}]*text-overflow:\s*ellipsis/);
});

test('de werf scrollt onderdelen voorbij de sticky bouwbalk en verbergt reset tijdens spelen', async()=>{
  const css = await readFile(new URL('./dist/steenwerf.css',import.meta.url),'utf8');
  assert.match(css,/scroll-padding-block-start:\s*var\(--sticky-build-clearance/);
  assert.match(css,/#reset\[hidden\]\s*\{\s*display:\s*none/);
});
