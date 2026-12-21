// Writes src/data/world.json: the land of an equirectangular world map as a grid of dots.
// Run with `node tools/make_map.mjs` after changing the grid; the site only reads the JSON.
import { readFileSync, writeFileSync } from 'node:fs';
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';

const STEP = 1.6;
const WEST = -180, EAST = 180, NORTH = 75, SOUTH = -50;

const topology = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-50m.json', import.meta.url)));
const land = feature(topology, topology.objects.land);

const cols = Math.floor((EAST - WEST) / STEP);
const rows = Math.floor((NORTH - SOUTH) / STEP);
const dots = [];
for (let r = 0; r < rows; r++)
  for (let c = 0; c < cols; c++) {
    const lon = WEST + (c + 0.5) * STEP, lat = NORTH - (r + 0.5) * STEP;
    if (geoContains(land, [lon, lat])) dots.push(c, r);
  }

writeFileSync(
  new URL('../src/data/world.json', import.meta.url),
  JSON.stringify({ step: STEP, west: WEST, north: NORTH, cols, rows, dots }),
);
console.log(`${dots.length / 2} dots on a ${cols} x ${rows} grid`);
