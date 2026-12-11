var format_JM_context = new ol.format.GeoJSON();
function moriaContextSource(data) {
    return new ol.source.Vector({
        features: format_JM_context.readFeatures(data, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }),
        attributions: ' '
    });
}

var lyr_JM_ruas = new ol.layer.Vector({
    title: 'Ruas',
    source: moriaContextSource(json_JM_ruas),
    style: style_JM_ruas,
    interactive: false
});
var lyr_JM_calcadas = new ol.layer.Vector({
    title: 'Calçadas',
    source: moriaContextSource(json_JM_calcadas),
    style: style_JM_calcadas,
    interactive: false
});
var lyr_JM_areaverde = new ol.layer.Vector({
    title: 'Áreas verdes complementares',
    source: moriaContextSource(json_JM_areaverde),
    style: style_JM_areaverde,
    interactive: false
});
var lyr_JM_textos_ruas = new ol.layer.Vector({
    title: 'Nomes das ruas',
    source: moriaContextSource(json_JM_textos_ruas),
    style: style_JM_textos_ruas,
    declutter: true,
    interactive: false
});
var lyr_JM_textos_quadras = new ol.layer.Vector({
    title: 'Números das quadras',
    source: moriaContextSource(json_JM_textos_quadras),
    style: style_JM_textos_quadras,
    declutter: true,
    interactive: false
});
