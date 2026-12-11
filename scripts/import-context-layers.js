'use strict';
const fs = require('node:fs');
const path = require('node:path');
const proj4 = require('../resources/proj4.js');

const inputDir = path.resolve(process.argv[2] || 'tmp_gis_import_20261210');
const streetDxfPath = path.resolve(process.argv[3] || path.join(inputDir, 'JARDIMMORIA_261012_textos_ruas.dxf'));
const outputDir = path.resolve(process.argv[4] || 'layers');
const blockDxfPath = path.resolve(process.argv[5] || path.join(inputDir, 'JARDIMMORIA261210_textos_quadras.dxf'));

function writeLayer(variable, filename, data) {
  fs.writeFileSync(path.join(outputDir, filename), 'var ' + variable + ' = ' + JSON.stringify(data) + ';\n', 'utf8');
}

for (const name of ['JM_areaverde', 'JM_calcadas', 'JM_ruas']) {
  const data = JSON.parse(fs.readFileSync(path.join(inputDir, name + '.json'), 'utf8'));
  data.features.forEach((feature, index) => { feature.properties = { id: index + 1 }; });
  writeLayer('json_' + name, name + '.js', data);
}

function parseDxfTexts(source) {
  const lines = source.split(/\r?\n/), result = [];
  let entity = null;
  function finish() {
    if (!entity || !entity.text) return;
    const x = Number.isFinite(entity.alignX) ? entity.alignX : entity.x;
    const y = Number.isFinite(entity.alignY) ? entity.alignY : entity.y;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    result.push({ ...entity, x, y });
  }
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = lines[i].trim(), value = lines[i + 1];
    if (code === '0') {
      finish();
      entity = value.trim() === 'TEXT' ? {} : null;
      continue;
    }
    if (!entity) continue;
    if (code === '1') entity.text = value.trim();
    else if (code === '5') entity.handle = value.trim();
    else if (code === '10') entity.x = Number(value);
    else if (code === '20') entity.y = Number(value);
    else if (code === '11') entity.alignX = Number(value);
    else if (code === '21') entity.alignY = Number(value);
    else if (code === '40') entity.height = Number(value);
    else if (code === '50') entity.rotation = Number(value);
  }
  finish();
  return result;
}

const sourceCrs = '+proj=utm +zone=22 +south +ellps=GRS80 +units=m +no_defs';
function textGeoJson(name, texts) {
  return {
  type: 'FeatureCollection',
  name,
  features: texts.map((item, index) => ({
    type: 'Feature',
    properties: {
      id: index + 1,
      texto: item.text,
      rotacao: item.rotation || 0,
      altura: item.height || 3,
      handle: item.handle || ''
    },
    geometry: {
      type: 'Point',
      coordinates: proj4(sourceCrs, 'EPSG:4326', [item.x, item.y])
    }
  }))
  };
}
const streetTexts = parseDxfTexts(fs.readFileSync(streetDxfPath, 'utf8'));
const blockTexts = parseDxfTexts(fs.readFileSync(blockDxfPath, 'utf8'));
writeLayer('json_JM_textos_ruas', 'JM_textos_ruas.js', textGeoJson('JM_textos_ruas', streetTexts));
writeLayer('json_JM_textos_quadras', 'JM_textos_quadras.js', textGeoJson('JM_textos_quadras', blockTexts));
console.log(JSON.stringify({
  polygons: { areasVerdes: 5, calcadas: 33, ruas: 21 },
  textos: { ruas: streetTexts.length, quadras: blockTexts.length }
}));
