(function () {
  var SEL = '.top-bar-mode-switch, [component-key="topBarSwitcher"], ' +
    '[data-component-key="topBarSwitcher"], [class*="top-bar-mode-switch"], ' +
    '.bili-logo, .bili-header__logo, .mini-header__logo, ' +
    '[class*="bili-logo"], [class*="header-logo"], [class*="logo-icon"], ' +
    '.left-entry .bili-logo, .left-entry__home, [class*="home-entry"], ' +
    '.top-bar-logo, [class*="top-bar-logo"], .ib-bili-logo-entry';
  var CSS = SEL + '{display:none!important;visibility:hidden!important;' +
    'opacity:0!important;pointer-events:none!important}';
  function inject(doc) {
    try {
      if (!doc || doc.getElementById('ib-early-logo-css')) return;
      var st = doc.createElement('style');
      st.id = 'ib-early-logo-css'; st.textContent = CSS;
      (doc.head || doc.documentElement).appendChild(st);
    } catch (e) {}
  }
  try { inject(document); } catch (e) {}
  try {
    if (typeof MutationObserver === 'function') {
      var mo = new MutationObserver(function (recs) {
        for (var i = 0; i < recs.length; i++) {
          var add = recs[i].addedNodes;
          for (var j = 0; j < add.length; j++) {
            var n = add[j];
            if (!n || n.nodeType !== 1) continue;
            try {
              inject(n.ownerDocument || document);
              if (n.matches && n.matches(SEL)) { try { n.remove(); } catch (e) {} }
              if (n.querySelectorAll) {
                var kids = n.querySelectorAll(SEL);
                for (var k = 0; k < kids.length; k++) { try { kids[k].remove(); } catch (e) {} }
              }
            } catch (e) {}
          }
        }
      });
      mo.observe(document.documentElement || document, { childList: true, subtree: true });
      
    }
  } catch (e) {}
})();
