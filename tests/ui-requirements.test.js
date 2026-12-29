'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = file => fs.readFileSync(file, 'utf8');

test('catálogo exportado contém área e logradouro dos 843 lotes da planilha', () => {
  const lots = JSON.parse(read('data/lotes-detalhes.json'));
  assert.equal(Object.keys(lots).length, 843);
  assert.deepEqual(lots['01-01'], { area: 277.44, logradouro: 'AVENIDA 15 DE OUTUBRO' });
});

test('Dados apresenta as colunas solicitadas, omite tipos e inclui o rodapé', () => {
  const html = read('atualizar.html'), script = read('resources/atualizar.js');
  assert.match(html, /<th>Código<\/th><th>Quadra<\/th><th>Lote<\/th><th>Área \(m²\)<\/th><th>Logradouro<\/th>/);
  assert.doesNotMatch(html, /<th>Objeto<\/th>/);
  assert.match(script, /CASAS POPULARES/); assert.match(script, /ÁREA VERDE/);
  assert.match(script, /Number\(item\.QUADRA\) !== 17/);
  assert.match(html, /Residencial Jardim Moriá/);
  assert.match(html, /Inteligência Comercial • dados de disponibilidade/);
  assert.match(html, /id="dados-auth"/);
  assert.match(html, /id="dados-editor" hidden/);
  assert.match(script, /let data, busy = false, lotes = \{\}, editToken = ''/);
  assert.match(script, /MoriaStore\.authenticate\(token\)/);
  assert.match(script, /MoriaStore\.save\([\s\S]*editToken/);
  assert.doesNotMatch(script, /localStorage|sessionStorage/);
});

test('Quadro e Dashboard incluem títulos, tabela, rodapés e intervalos solicitados', () => {
  const map = read('index.html'), dashboard = read('dashboard.html'), dashboardScript = read('resources/dashboard.js');
  assert.match(map, /<span>Disponibilidade<\/span>/);
  assert.match(map, /id="lotes-disponiveis"/);
  assert.match(map, /<th>Quadra<\/th><th>Lote<\/th><th>Área \(m²\)<\/th><th>Logradouro<\/th>/);
  assert.doesNotMatch(map, /<th>Código<\/th>/);
  assert.match(map, /font:400 13px/);
  assert.match(map, /Residencial Jardim Moriá/);
  assert.match(map, /Inteligência Comercial • dados de disponibilidade/);
  assert.match(dashboard, /Vendas & Disponibilidade/);
  assert.match(dashboard, /Estoque atual e a evolução das movimentações\./);
  assert.doesNotMatch(dashboard, /Acompanhe o estoque atual/);
  for (const label of ['Cadastros', 'Carteira', 'Contratos', 'Disponíveis', 'Vendas', 'Cancelamentos', 'Incremento mensal']) assert.match(dashboard, new RegExp(label));
  assert.match(dashboard, /<small>Total<\/small>/);
  assert.match(dashboard, /Disponíveis \+ Contratos/);
  assert.match(dashboard, /Vendidos \+ Quitados/);
  assert.match(dashboard, /<p>Disponíveis<\/p><strong id="available">—<\/strong><small>Estoque<\/small>/);
  assert.doesNotMatch(dashboard, /Período aplicado ao histórico|Estoque sempre na situação atual/);
  assert.ok(dashboard.indexOf('id="message"') < dashboard.indexOf('class="heading"'));
  assert.ok(dashboard.indexOf('<h2>Movimentações por período</h2>') < dashboard.indexOf('class="filters"'));
  assert.ok(dashboard.indexOf('class="filters"') < dashboard.indexOf('Vendas registradas'));
  assert.ok(dashboard.indexOf('<p>Cancelamentos</p>') < dashboard.indexOf('<p>Disponíveis</p>'));
  assert.ok(dashboard.indexOf('<p>Disponíveis</p>') < dashboard.indexOf('<p>Incremento mensal</p>'));
  assert.match(dashboardScript, /maximumFractionDigits:\s*0/);
  assert.match(dashboardScript, /'Atualizado em '\s*\+\s*data\.updatedDate/);
  assert.doesNotMatch(dashboardScript, /Dados publicados • Atualizado em/);
  assert.doesNotMatch(dashboardScript, /current-growth[\s\S]{0,300}minimumFractionDigits/);
  assert.match(dashboard, /Residencial Jardim Moriá/);
  assert.match(dashboard, /Inteligência Comercial • dados de disponibilidade/);
  assert.match(dashboard, /id="dashboard-auth"/);
  assert.match(dashboard, /id="dashboard-main" hidden/);
  assert.match(dashboardScript, /MoriaStore\.authenticate\(token\)/);
  assert.match(dashboardScript, /MoriaStore\.loadAdmin\(editToken\)/);
  assert.doesNotMatch(dashboardScript, /localStorage|sessionStorage/);
  assert.match(dashboard, /<label>Intervalos<select id="interval">/);
  for (const label of ['Últimos 12 meses', 'Ano Atual', 'Ano Anterior']) assert.match(dashboard, new RegExp(label));
});

test('títulos usam separador vertical e logotipo como ícone', () => {
  const expected = {
    'index.html': 'Disponibilidade | Jardim Moriá',
    'index2.html': 'Disponibilidade | Jardim Moriá',
    'dashboard.html': 'Dashboard | Jardim Moriá',
    'atualizar.html': 'Dados | Jardim Moriá'
  };
  for (const [file, title] of Object.entries(expected)) {
    const html = read(file);
    assert.match(html, new RegExp('<title>' + title.replace('|', '\\|') + '<\\/title>'));
    assert.match(html, /<link rel="icon" type="image\/png" href="images\/logo_jardimmoria\.png">/);
    assert.doesNotMatch(html, /<title>[^<]*[—-][^<]*<\/title>/);
  }
});

test('mapa usa a paleta de situações e marcador frontal dos disponíveis', () => {
  const style = read('styles/JARDIMMORI_1_style.js'), layers = read('layers/layers.js'), mapScript = read('resources/qgis2web.js');
  for (const color of ['#F2E8D5', '#A8C9A0', '#E5C99C', '#9FD8AF', '#3F9564']) assert.match(style, new RegExp(color));
  for (const situation of ['VENDIDO', 'DISPONIVEL', 'QUITADO', 'BLOQUEADO', 'AREA VERDE', 'CASAS POPULARES']) assert.match(style, new RegExp(situation));
  assert.match(style, /new WeakMap\(\)/);
  assert.match(style, /marker\.maxRadiusMapUnits \/ resolution/);
  assert.match(style, /lineCap: 'round'/);
  assert.match(style, /lineJoin: 'round'/);
  assert.match(style, /width: 0\.75/);
  assert.doesNotMatch(style, /feature\.get\('_frontMarker'\)/);
  assert.match(layers, /prepareFrontMarkers/);
  assert.match(layers, /frontageOverrides/);
  for (const override of [
    "'05-03': 2", "'05-04': 1", "'05-05': 2", "'05-19': 4",
    ...Array.from({ length: 11 }, (_, i) => "'05-" + (20 + i) + "': 3"),
    "'06-03': 3", "'06-04': 4", "'06-29': 2", "'06-30': 1"
  ]) assert.match(layers, new RegExp(override));
  for (const lot of ['02-01', '02-19', '04-01', '04-02', '06-31', '06-32', '07-03', '07-04', '07-16', '07-17', '07-29', '07-30']) assert.match(layers, new RegExp(lot));
  for (const override of ["'04-01': 1", "'06-32': 2", "'07-04': 4", "'07-29': 2"]) assert.match(layers, new RegExp(override));
  assert.match(layers, /edgeCounts/);
  assert.match(layers, /typicalFrontageByBlock/);
  assert.match(layers, /textRotation/);
  assert.match(layers, /getInteriorPoints/);
  assert.match(layers, /intersectsCoordinate/);
  assert.match(layers, /maxRadiusMapUnits/);
  assert.doesNotMatch(layers, /feature\.set\('_frontMarker'/);
  assert.match(mapScript, /setZoom\(map\.getView\(\)\.getZoom\(\) \+ 1\)/);
});

test('mapa integra ruas, calçadas, áreas verdes e textos do cadastro', () => {
  const html = read('index2.html'), layerConfig = read('layers/layers.js');
  const contextStyle = read('styles/JM_context_style.js'), lotStyle = read('styles/JARDIMMORI_1_style.js');
  for (const file of ['JM_areaverde.js', 'JM_calcadas.js', 'JM_ruas.js', 'JM_textos_ruas.js', 'JM_textos_quadras.js']) assert.match(html, new RegExp(file.replace('.', '\\.')));
  assert.match(layerConfig, /lyr_JM_ruas,lyr_JM_calcadas,lyr_JM_areaverde,lyr_JARDIMMORI_1,lyr_JM_textos_ruas,lyr_JM_textos_quadras/);
  for (const color of ['#C9CED3', '#E8EAED', '#343A40']) assert.match(contextStyle, new RegExp(color));
  assert.match(lotStyle, /feature\.get\('LOTE'\)/);
  assert.match(lotStyle, /resolution > 0\.5/);
  assert.match(lotStyle, /rotation: rotation/);
  assert.match(contextStyle, /resolution > 0\.65 \? 8/);
  function layer(file) {
    return JSON.parse(read('layers/' + file).replace(/^var\s+\w+\s*=\s*/, '').replace(/;\s*$/, ''));
  }
  assert.equal(layer('JM_areaverde.js').features.length, 5);
  assert.equal(layer('JM_calcadas.js').features.length, 33);
  assert.equal(layer('JM_ruas.js').features.length, 21);
  const labels = layer('JM_textos_ruas.js').features;
  assert.equal(labels.length, 37);
  assert.ok(labels.some(feature => feature.properties.texto === 'AVENIDA ORLANDO MENDONÇA DE LIMA'));
  assert.ok(labels.every(feature => Number.isFinite(feature.properties.rotacao)));
  const blockLabels = layer('JM_textos_quadras.js').features;
  assert.equal(blockLabels.length, 17);
  assert.deepEqual(blockLabels.map(feature => feature.properties.texto).sort(),
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17']);
  assert.match(contextStyle, /style_JM_textos_quadras/);
  assert.match(contextStyle, /radius: radius/);
  assert.match(contextStyle, /var textHaloWidth = 2\.5/);
  assert.match(contextStyle, /size \* 0\.62 \+ textHaloWidth \/ 2 \+ 0\.75/);
  assert.match(contextStyle, /width: textHaloWidth/);
  assert.match(contextStyle, /moriaLotNumberFontSize\(resolution\) \* 1\.5/);
  assert.match(lotStyle, /var size = moriaLotNumberFontSize\(resolution\)/);
  assert.match(contextStyle, /color: '#F2E8D5'/);
  assert.match(contextStyle, /color: 'rgba\(82,76,68,0\.82\)'/);
});
