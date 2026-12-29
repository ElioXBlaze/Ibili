var IB_ASSET_ROOT = "https://raw.githubusercontent.com/ElioXBlaze/Ibili/stable-version-source/assets", IB_MEDIA = {};
  /*显式挂到脚本所在 window：资源层 IIFE 与此处同一作用域，
     拉到 Blob 后可原地替换 IB_MEDIA 的值，用户换壁纸即命中本地缓存。 */
  