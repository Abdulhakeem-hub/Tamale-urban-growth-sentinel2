var roi = ee.Geometry.Rectangle([-0.91, 9.33, -0.77, 9.47]);
Map.centerObject(roi, 11);
Map.addLayer(roi, {color: 'red'}, 'Study area');
var col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
.filterBounds(roi)
.filterDate('2019-12-01', '2020-03-01');
print('Scenes:', col.size());
print('First scene:', col.first());
Map.addLayer(col.first(), {bands: ['B4', 'B3', 'B2'], min: 0, max: 3000}, 
'One scene');
