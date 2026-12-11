var style_JM_ruas = new ol.style.Style({
    fill: new ol.style.Fill({ color: '#C9CED3' }),
    stroke: new ol.style.Stroke({ color: '#B9BFC5', width: 0.7, lineCap: 'round', lineJoin: 'round' })
});

var style_JM_calcadas = new ol.style.Style({
    fill: new ol.style.Fill({ color: '#E8EAED' }),
    stroke: new ol.style.Stroke({ color: '#D4D8DC', width: 0.65, lineCap: 'round', lineJoin: 'round' })
});

var style_JM_areaverde = new ol.style.Style({
    fill: new ol.style.Fill({ color: '#A8C9A0' }),
    stroke: new ol.style.Stroke({ color: '#7FA578', width: 0.75, lineCap: 'round', lineJoin: 'round' })
});

var moriaStreetLabelStyles = new Map();
function moriaLotNumberFontSize(resolution) {
    return resolution > 0.3 ? 8.5 : resolution > 0.18 ? 10.5 : 13;
}
function normalizeStreetRotation(degrees) {
    var normalized = ((Number(degrees || 0) + 180) % 360) - 180;
    if (normalized > 90) normalized -= 180;
    if (normalized < -90) normalized += 180;
    return -normalized * Math.PI / 180;
}

function style_JM_textos_ruas(feature, resolution) {
    if (resolution > 2.4) return null;
    var text = String(feature.get('texto') || '');
    var size = resolution > 0.65 ? 8 : resolution > 0.34 ? 10 : resolution > 0.18 ? 12 : 14;
    var rotation = normalizeStreetRotation(feature.get('rotacao'));
    var key = text + '|' + size + '|' + rotation.toFixed(5);
    if (!moriaStreetLabelStyles.has(key)) {
        moriaStreetLabelStyles.set(key, new ol.style.Style({
            text: new ol.style.Text({
                text: text,
                font: '600 ' + size + 'px Arial, sans-serif',
                textAlign: 'center',
                textBaseline: 'middle',
                rotation: rotation,
                rotateWithView: true,
                overflow: true,
                fill: new ol.style.Fill({ color: '#343A40' }),
                stroke: new ol.style.Stroke({ color: 'rgba(255,255,255,0.88)', width: 2.5 })
            }),
            zIndex: 30
        }));
    }
    return moriaStreetLabelStyles.get(key);
}

var moriaBlockLabelStyles = new Map();
function style_JM_textos_quadras(feature, resolution) {
    if (resolution > 2.4) return null;
    var text = String(feature.get('texto') || '');
    var size = resolution <= 0.5
        ? moriaLotNumberFontSize(resolution) * 1.5
        : resolution > 0.65 ? 8 : 10;
    var textHaloWidth = 2.5;
    // Folga mínima para dois dígitos, incluindo integralmente o halo branco.
    var radius = size * 0.62 + textHaloWidth / 2 + 0.75;
    var rotation = normalizeStreetRotation(feature.get('rotacao'));
    var key = text + '|' + size + '|' + rotation.toFixed(5);
    if (!moriaBlockLabelStyles.has(key)) {
        moriaBlockLabelStyles.set(key, new ol.style.Style({
            image: new ol.style.Circle({
                radius: radius,
                fill: new ol.style.Fill({ color: '#F2E8D5' }),
                stroke: new ol.style.Stroke({
                    color: 'rgba(82,76,68,0.82)',
                    width: 0.75
                })
            }),
            text: new ol.style.Text({
                text: text,
                font: '600 ' + size + 'px Arial, sans-serif',
                textAlign: 'center',
                textBaseline: 'middle',
                rotation: rotation,
                rotateWithView: true,
                fill: new ol.style.Fill({ color: '#343A40' }),
                stroke: new ol.style.Stroke({ color: 'rgba(255,255,255,0.88)', width: textHaloWidth })
            }),
            zIndex: 40
        }));
    }
    return moriaBlockLabelStyles.get(key);
}
