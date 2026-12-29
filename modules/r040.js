function ibResolveAsset(v) {
  if (typeof v !== 'string' || v.indexOf('data:image/') === 0) return v;
  var m = /([^/?#]+\.(?:jpg|jpeg|png|webp))(?:[?#].*)?$/i.exec(v);
  if (!m) return v;
  var key = ibAssetAlias(m[1]);
  if (key && IB_MEDIA[key]) return IB_MEDIA[key];
  /* 新体系自身已带变体目录：按目录精确匹配，避免 full/thumbs 同名被 full 优先吃掉 */
  var dir = /\/scenes\/(full|thumbs)\//.exec(v);
  if (dir) {
    var want = '/scenes/' + dir[1] + '/' + m[1];
    if (IB_MEDIA[want]) return IB_MEDIA[want];
  }
  /* 未知来源：按文件名查，full/ 优先（full 与 thumbs 同名） */
  var file = m[1], keys = Object.keys(IB_MEDIA), i;
  for (i = 0; i < keys.length; i++) {
    if (keys[i].indexOf('/full/') >= 0 && keys[i].slice(keys[i].lastIndexOf('/') + 1) === file) return IB_MEDIA[keys[i]];
  }
  for (i = 0; i < keys.length; i++) {
    if (keys[i].slice(keys[i].lastIndexOf('/') + 1) === file) return IB_MEDIA[keys[i]];
  }
  return v;
}

/* 菜单命令在 document-start 注册，随后派发。 */
