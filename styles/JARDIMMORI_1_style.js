var moriaSituationColors = {
    'VENDIDO': '#F2E8D5',
    'DISPONIVEL': '#F2E8D5',
    'QUITADO': '#F2E8D5',
    'BLOQUEADO': '#F2E8D5',
    'AREA VERDE': '#A8C9A0',
    'CASAS POPULARES': '#E5C99C'
};

function normalizeMoriaSituation(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
}

var moriaPolygonStyles = {};
Object.keys(moriaSituationColors).forEach(function (situation) {
    moriaPolygonStyles[situation] = new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: 'rgba(82,76,68,0.82)',
            lineCap: 'round',
            lineJoin: 'round',
            width: 0.75
        }),
        fill: new ol.style.Fill({ color: moriaSituationColors[situation] })
    });
});

var moriaFrontMarkers = new WeakMap();
var moriaAvailableMarkerStyles = new Map();
var moriaLotLabelStyles = new Map();

function moriaAvailableMarkerStyle(radius) {
    var safeRadius = Math.floor(radius * 4) / 4;
    if (safeRadius < 0.5) return null;
    var key = safeRadius.toFixed(2);
    if (!moriaAvailableMarkerStyles.has(key)) {
        var strokeWidth = Math.min(2, safeRadius * 0.35);
        moriaAvailableMarkerStyles.set(key, new ol.style.Style({
            geometry: function (feature) {
                var marker = moriaFrontMarkers.get(feature);
                return marker ? marker.geometry : null;
            },
            image: new ol.style.Circle({
                radius: Math.max(0.25, safeRadius - strokeWidth / 2),
                fill: new ol.style.Fill({ color: '#9FD8AF' }),
                stroke: new ol.style.Stroke({ color: '#3F9564', width: strokeWidth })
            }),
            zIndex: 10
        }));
    }
    return moriaAvailableMarkerStyles.get(key);
}

function moriaLotLabelStyle(feature, resolution) {
    if (resolution > 0.5) return null;
    var value = feature.get('LOTE');
    if (value === null || value === undefined || value === '') return null;
    var text = String(Number(value));
    var size = moriaLotNumberFontSize(resolution);
    var marker = moriaFrontMarkers.get(feature);
    var rotation = marker ? marker.rotation : 0;
    var key = text + '|' + size + '|' + rotation.toFixed(5);
    if (!moriaLotLabelStyles.has(key)) {
        moriaLotLabelStyles.set(key, new ol.style.Style({
            text: new ol.style.Text({
                text: text,
                font: '600 ' + size + 'px Arial, sans-serif',
                textAlign: 'center',
                textBaseline: 'middle',
                rotation: rotation,
                rotateWithView: true,
                overflow: true,
                fill: new ol.style.Fill({ color: '#4C4740' }),
                stroke: new ol.style.Stroke({ color: 'rgba(255,255,255,0.9)', width: 2 })
            }),
            zIndex: 20
        }));
    }
    return moriaLotLabelStyles.get(key);
}

var style_JARDIMMORI_1 = function (feature, resolution) {
    var situation = normalizeMoriaSituation(feature.get('SITUACAO'));
    var polygonStyle = moriaPolygonStyles[situation] || moriaPolygonStyles.VENDIDO;
    var styles = [polygonStyle];
    if (situation === 'DISPONIVEL') {
        var marker = moriaFrontMarkers.get(feature);
        if (marker) {
            var markerStyle = moriaAvailableMarkerStyle(Math.min(9, marker.maxRadiusMapUnits / resolution));
            if (markerStyle) styles.push(markerStyle);
        }
    }
    if (['VENDIDO', 'DISPONIVEL', 'QUITADO', 'BLOQUEADO'].includes(situation)) {
        var labelStyle = moriaLotLabelStyle(feature, resolution);
        if (labelStyle) styles.push(labelStyle);
    }
    return styles;
};
