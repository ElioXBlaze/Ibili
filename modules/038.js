function ibAssetAlias(file) {
  var ext = (/\.(?:jpg|jpeg|png|webp)$/i.exec(file) || [''])[0];
  if (!ext) return '';
  var stem = file.slice(0, -ext.length);
  var thumb = /-thumbnail$/i.test(stem);
  if (thumb) stem = stem.slice(0, -10);
  var name = '', group = '';
  var scenes = { 'green-white-mountains': 'ridge', 'night-sky-stars': 'stars',
    'outer-space-photo': 'orbit', 'rocky-mountain-cloudscape': 'clouds',
    'sailboats-moored-at-the-exumas': 'harbor' };
  if (Object.prototype.hasOwnProperty.call(scenes, stem)) { group = 'scene'; name = scenes[stem]; }
  else if (/^\d{4}-[a-z]{2,5}$/i.test(stem)) { group = 'scene'; name = 'gala'; }
  else if (/^\d{4}-[\u4e00-\u9fa5]+$/.test(stem)) { group = 'scene'; name = 'spring'; }
  else if (/^[a-z]{2,4}\d{4}(?:-[a-z]{2,4})?$/i.test(stem)) { group = 'scene'; name = 'stage'; }
  var sc = /^ib-scene-(.+)$/i.exec(stem);
  if (sc) { group = 'scene'; name = sc[1] === 'iris-moonlight' ? 'moonlight' : sc[1]; }
  var fg = /^ib-figure-([a-z])$/i.exec(stem);
  if (fg) { group = 'figure'; name = fg[1].toLowerCase(); }
  else {
    var g2 = /^(\d{2})[a-z]{4}-(\d)$/i.exec(stem);
    if (g2) { group = 'figure'; name = 'abcd'.charAt((Number(g2[1]) < 30 ? 0 : 2) + Number(g2[2]) - 1); }
  }
  var ir = /^iris-(.+)$/i.exec(stem);
  if (ir) { group = 'iris'; name = ir[1]; }
  if (!name) return '';
  if (group === 'scene') return '/scenes/' + (thumb ? 'thumbs/' : 'full/') + name + ext;
  if (group === 'figure') return '/characters/figures/' + name + ext;
  if (group === 'iris') return '/characters/iris/' + name + ext;
  return '';
}
