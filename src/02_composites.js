var roi = ee.Geometry.Rectangle([-0.91, 9.33, -0.77, 9.47]);
var bands = ['B2', 'B3', 'B4', 'B8', 'B11', 'B12'];
function maskS2(img) {
var scl = img.select('SCL');
var good = scl.neq(3).and(scl.neq(8)).and(scl.neq(9))
.and(scl.neq(10)).and(scl.neq(11));
return img.updateMask(good).select(bands).divide(10000);
}
function getCol(start, end) {
return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
.filterBounds(roi).filterDate(start, end)
.filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 30));
}

var col2020 = getCol('2019-12-01', '2020-03-01');
var col2026 = getCol('2025-12-01', '2026-03-01');
print('Scenes 2020:', col2020.size());
print('Scenes 2026:', col2026.size());
var img2020 = col2020.map(maskS2).median().clip(roi);
var img2026 = col2026.map(maskS2).median().clip(roi);
var vis = {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.3};
Map.centerObject(roi, 12);
Map.addLayer(img2020, vis, 'RGB 2020');
Map.addLayer(img2026, vis, 'RGB 2026');

function indices(i) {
return i.normalizedDifference(['B8', 'B4']).rename('NDVI')
.addBands(i.normalizedDifference(['B11', 'B8']).rename('NDBI'))
.addBands(i.normalizedDifference(['B3', 'B11']).rename('MNDWI'));
}
var idx2026 = indices(img2026);
Map.addLayer(idx2026.select('NDVI'), {min: 0, max: 0.7, palette: ['brown',
'yellow', 'green']}, 'NDVI 2026');
Map.addLayer(idx2026.select('NDBI'), {min: -0.4, max: 0.3}, 'NDBI 2026');
Map.addLayer(idx2026.select('MNDWI'), {min: -0.5, max: 0.5}, 'MNDWI 2026');

[['2020', img2020], ['2026', img2026]].forEach(function(p) {
Export.image.toDrive({
image: p[1].toFloat(),
description: 'tamale_s2_' + p[0],
folder: 'tamale_project',
region: roi,
scale: 10,
crs: 'EPSG:32630',
maxPixels: 1e9
});
});
