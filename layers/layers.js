var wms_layers = [];


        var lyr_GoogleTerrain_0 = new ol.layer.Tile({
            'title': 'Google Terrain',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: '<a href="https://www.google.at/permissions/geoguidelines/attr-guide.html">Map data ©2015 Google</a>',
                url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}'
            })
        });
var format_JARDIMMORI_1 = new ol.format.GeoJSON();
var features_JARDIMMORI_1 = format_JARDIMMORI_1.readFeatures(json_JARDIMMORI_1, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});

// Localiza a testada provável de cada lote pelas arestas externas do conjunto.
// O marcador é colocado no meio dessa aresta e deslocado para dentro do polígono.
(function prepareFrontMarkers(features) {
    var frontageOverrides = {
        '01-22': 1, // Rua Antonio Teixeira dos Santos, alinhada ao lote 21.
        '02-01': 3, '02-02': 4, '02-03': 1, '02-04': 2, '02-05': 1,
        '02-06': 1, '02-07': 1, '02-08': 1, '02-09': 1, '02-10': 1,
        '02-11': 1, '02-12': 1, '02-13': 1, '02-14': 1, '02-15': 1,
        '02-16': 1, '02-17': 1, '02-18': 1, '02-19': 2,
        '04-01': 1, '04-02': 1,
        '05-03': 2, '05-04': 1, '05-05': 2,
        // Lotes com duas frentes: usar a Rua G.
        '05-19': 4, '05-20': 3, '05-21': 3, '05-22': 3,
        '05-23': 3, '05-24': 3, '05-25': 3, '05-26': 3,
        '05-27': 3, '05-28': 3, '05-29': 3, '05-30': 3,
        '06-03': 3, '06-04': 4, '06-29': 2, '06-30': 1,
        '06-31': 1, '06-32': 2,
        '07-03': 3, '07-04': 4, '07-16': 1, '07-17': 1,
        '07-29': 2, '07-30': 1,
        // Testadas conferidas com os logradouros e as calçadas.
        '01-20': 4, '01-39': 4,
        '03-01': 0, '03-02': 0, '03-09': 4, '03-16': 1, '03-17': 1,
        '03-30': 4,
        '04-03': 1, '04-04': 1, '04-05': 1, '04-06': 1, '04-07': 2,
        '04-08': 1, '04-09': 1, '04-12': 1, '04-13': 2, '04-14': 1,
        '04-15': 1, '04-16': 1, '04-17': 1, '04-18': 1, '04-19': 1,
        '07-31': 1, '07-32': 1, '07-45': 3,
        '08-28': 1, '08-29': 2, '08-30': 2, '08-31': 2, '08-57': 4,
        '09-28': 2, '09-29': 1, '09-30': 1, '09-31': 1, '09-45': 3,
        '09-57': 0, '09-58': 4,
        '10-03': 3, '10-04': 3, '10-30': 2, '10-31': 2, '10-32': 1,
        '10-33': 1,
        '11-04': 4, '11-29': 1,
        '12-11': 0, '12-37': 1, '12-38': 1, '12-39': 1,
        '13-31': 1, '13-32': 2, '13-64': 1,
        '14-02': 3, '14-39': 1, '14-40': 1, '14-41': 1, '14-77': 3,
        '15-38': 1, '15-40': 1,
        '16-02': 3, '16-38': 1, '16-39': 1, '16-40': 1
    };
    function rings(feature) {
        var geometry = feature.getGeometry();
        if (geometry.getType() === 'Polygon') return [geometry.getCoordinates()[0]];
        if (geometry.getType() === 'MultiPolygon') return geometry.getCoordinates().map(function (polygon) { return polygon[0]; });
        return [];
    }
    function pointKey(coordinate) {
        return coordinate[0].toFixed(3) + ',' + coordinate[1].toFixed(3);
    }
    function edgeKey(start, end) {
        var a = pointKey(start), b = pointKey(end);
        return a < b ? a + '|' + b : b + '|' + a;
    }
    function distanceToSegment(point, start, end) {
        var dx = end[0] - start[0], dy = end[1] - start[1];
        var lengthSquared = dx * dx + dy * dy;
        if (!lengthSquared) return Math.hypot(point[0] - start[0], point[1] - start[1]);
        var position = Math.max(0, Math.min(1, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared));
        return Math.hypot(point[0] - (start[0] + position * dx), point[1] - (start[1] + position * dy));
    }
    function clearance(point, featureRings) {
        var minimum = Infinity;
        featureRings.forEach(function (ring) {
            for (var i = 0; i < ring.length - 1; i++) minimum = Math.min(minimum, distanceToSegment(point, ring[i], ring[i + 1]));
        });
        return minimum;
    }
    function median(values) {
        var sorted = values.slice().sort(function (a, b) { return a - b; });
        var middle = Math.floor(sorted.length / 2);
        return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
    }
    function textRotation(start, end) {
        var angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
        while (angle > Math.PI / 2) angle -= Math.PI;
        while (angle < -Math.PI / 2) angle += Math.PI;
        return -angle;
    }
    var edgeCounts = new Map();
    features.forEach(function (feature) {
        rings(feature).forEach(function (ring) {
            for (var i = 0; i < ring.length - 1; i++) {
                var key = edgeKey(ring[i], ring[i + 1]);
                edgeCounts.set(key, (edgeCounts.get(key) || 0) + 1);
            }
        });
    });
    var candidatesByFeature = new WeakMap();
    var frontageLengthsByBlock = new Map();
    features.forEach(function (feature) {
        var candidates = [];
        rings(feature).forEach(function (ring) {
            for (var i = 0; i < ring.length - 1; i++) {
                var start = ring[i], end = ring[i + 1];
                if (edgeCounts.get(edgeKey(start, end)) === 1) {
                    var dx = end[0] - start[0], dy = end[1] - start[1];
                    candidates.push({ index: i, start: start, end: end, lengthSquared: dx * dx + dy * dy });
                }
            }
        });
        candidatesByFeature.set(feature, candidates);
        if (candidates.length === 1) {
            var block = String(feature.get('QUADRA'));
            if (!frontageLengthsByBlock.has(block)) frontageLengthsByBlock.set(block, []);
            frontageLengthsByBlock.get(block).push(Math.sqrt(candidates[0].lengthSquared));
        }
    });
    var typicalFrontageByBlock = new Map();
    frontageLengthsByBlock.forEach(function (lengths, block) {
        typicalFrontageByBlock.set(block, median(lengths));
    });
    features.forEach(function (feature) {
        var candidates = candidatesByFeature.get(feature) || [], featureRings = rings(feature);
        if (!candidates.length) return;
        var overriddenIndex = frontageOverrides[feature.get('QDLT')];
        var front = candidates.find(function (candidate) { return candidate.index === overriddenIndex; });
        if (!front) {
            var typicalLength = typicalFrontageByBlock.get(String(feature.get('QUADRA')));
            candidates.sort(function (a, b) {
                if (!typicalLength) return a.lengthSquared - b.lengthSquared;
                return Math.abs(Math.sqrt(a.lengthSquared) - typicalLength) - Math.abs(Math.sqrt(b.lengthSquared) - typicalLength);
            });
            front = candidates[0];
        }
        var geometry = feature.getGeometry();
        var interior = geometry.getType() === 'MultiPolygon'
            ? geometry.getInteriorPoints().getCoordinates()[0]
            : geometry.getInteriorPoint().getCoordinates();
        var midpoint = [(front.start[0] + front.end[0]) / 2, (front.start[1] + front.end[1]) / 2];
        var markerCoordinate = null;
        [0.42, 0.55, 0.7, 0.85, 1].some(function (inset) {
            var candidate = [
                midpoint[0] + (interior[0] - midpoint[0]) * inset,
                midpoint[1] + (interior[1] - midpoint[1]) * inset
            ];
            if (geometry.intersectsCoordinate(candidate)) { markerCoordinate = candidate; return true; }
            return false;
        });
        if (!markerCoordinate) markerCoordinate = [interior[0], interior[1]];
        moriaFrontMarkers.set(feature, {
            geometry: new ol.geom.Point(markerCoordinate),
            maxRadiusMapUnits: clearance(markerCoordinate, featureRings) * 0.82,
            rotation: textRotation(front.start, front.end)
        });
    });
}(features_JARDIMMORI_1));

var jsonSource_JARDIMMORI_1 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_JARDIMMORI_1.addFeatures(features_JARDIMMORI_1);
var lyr_JARDIMMORI_1 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_JARDIMMORI_1, 
                style: style_JARDIMMORI_1,
                popuplayertitle: 'JARDIM MORIÁ',
                interactive: true,
    title: 'JARDIM MORIÁ<br />\
    <span style="display:inline-block;width:13px;height:13px;background:#F2E8D5;border:1px solid #000"></span> VENDIDO / DISPONÍVEL / QUITADO / BLOQUEADO<br />\
    <span style="display:inline-block;width:13px;height:13px;background:#A8C9A0;border:1px solid #000"></span> ÁREA VERDE<br />\
    <span style="display:inline-block;width:13px;height:13px;background:#E5C99C;border:1px solid #000"></span> CASAS POPULARES<br />\
    <span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#9FD8AF;border:2px solid #3F9564"></span> LOTE DISPONÍVEL' });

lyr_GoogleTerrain_0.setVisible(true);lyr_JARDIMMORI_1.setVisible(true);
var layersList = [lyr_GoogleTerrain_0,lyr_JM_ruas,lyr_JM_calcadas,lyr_JM_areaverde,lyr_JARDIMMORI_1,lyr_JM_textos_ruas,lyr_JM_textos_quadras];
lyr_JARDIMMORI_1.set('fieldAliases', {'QUADRA': 'QUADRA', 'LOTE': 'LOTE', 'QDLT': 'QDLT', 'STATUS': 'STATUS', 'SITUACAO': 'SITUACAO', });
lyr_JARDIMMORI_1.set('fieldImages', {'QUADRA': 'Range', 'LOTE': 'Range', 'QDLT': 'TextEdit', 'STATUS': 'TextEdit', 'SITUACAO': 'TextEdit', });
lyr_JARDIMMORI_1.set('fieldLabels', {'QUADRA': 'header label - always visible', 'LOTE': 'header label - always visible', 'QDLT': 'hidden field', 'STATUS': 'hidden field', 'SITUACAO': 'header label - always visible', });
lyr_JARDIMMORI_1.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});
