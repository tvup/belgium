/* —————————————————————————————————————————————
   Belgien-opråb widget
   Sæt dette script ind på din egen side:
   
   <script defer src="https://din-domein.dk/belgium-widget.js"></script>
   
   Widgeten viser Belgiens flag i kanten. Ved hover folder den sig ud
   med en titel om problemet. Klik åbner opråbs-siden.
   ————————————————————————————————————————————— */

(function () {
    'use strict';

    // Konfiguration — ændr disse efter behov
    var config = {
        // URL til opråbs-siden (ændr til din egen hosting)
        targetUrl: 'https://din-domein.dk/belgium/index.html',

        // Placering: 'left' eller 'right'
        side: 'right',

        // Titel der vises når man folder ud
        title: 'Kære Belgien',

        // Undertekst (valgfri, vises under titlen)
        subtitle: 'Belgien er galt på — censur og fejljede mål',

        // Flag-størrelse i sammenklappet tilstand
        collapsedWidth: 48,
        collapsedHeight: 32,

        // Udvidede mål
        expandedWidth: 260,
        expandedHeight: 120
    };

    // CSS inde i scriptet (selvindkapslet)
    var css = [
        '.belgium-widget {',
        '  position: fixed;',
        '  top: 50%;',
        '  transform: translateY(-50%);',
        '  z-index: 2147483647;',
        '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;',
        '  cursor: pointer;',
        '  box-shadow: 0 4px 12px rgba(0,0,0,0.15);',
        '  border-radius: 4px 0 0 4px;',
        '  overflow: hidden;',
        '  background: #fff;',
        '  transition: width 0.25s ease, height 0.25s ease;',
        '  border: 1px solid rgba(0,0,0,0.08);',
        '}',
        '.belgium-widget.collapsed {',
        '  width: ' + config.collapsedWidth + 'px;',
        '  height: ' + config.collapsedHeight + 'px;',
        '}',
        '.belgium-widget.expanded {',
        '  width: ' + config.expandedWidth + 'px;',
        '  height: ' + config.expandedHeight + 'px;',
        '}',
        '.belgium-widget.right { right: 0; }',
        '.belgium-widget.left { left: 0; border-radius: 0 4px 4px 0; }',
        '.belgium-widget__flag {',
        '  display: flex;',
        '  height: 100%;',
        '}',
        '.belgium-widget__stripe { flex: 1; }',
        '.belgium-widget__stripe--black { background: #000000; }',
        '.belgium-widget__stripe--yellow { background: #fdcd00; }',
        '.belgium-widget__stripe--red { background: #ed2939; }',
        '.belgium-widget__panel {',
        '  padding: 16px;',
        '  display: flex;',
        '  flex-direction: column;',
        '  justify-content: center;',
        '  height: 100%;',
        '}',
        '.belgium-widget__title {',
        '  font-weight: 700;',
        '  font-size: 16px;',
        '  color: #0f172a;',
        '  margin: 0 0 6px;',
        '  line-height: 1.3;',
        '}',
        '.belgium-widget__subtitle {',
        '  font-size: 13px;',
        '  color: #475569;',
        '  margin: 0;',
        '  line-height: 1.4;',
        '  display: -webkit-box;',
        '  -webkit-line-clamp: 3;',
        '  -webkit-box-orient: vertical;',
        '  overflow: hidden;',
        '}',
        '.belgium-widget__hint {',
        '  position: absolute;',
        '  bottom: 8px;',
        '  right: 8px;',
        '  left: 8px;',
        '  font-size: 11px;',
        '  color: #94a3b8;',
        '  text-align: center;',
        '  opacity: 0;',
        '  transition: opacity 0.2s ease;',
        '  pointer-events: none;',
        '}',
        '.belgium-widget.expanded .belgium-widget__hint { opacity: 1; }',
        '.belgium-widget__inner {',
        '  display: flex;',
        '  width: 100%;',
        '  height: 100%;',
        '}',
    ].join('\n');

    // Injicer CSS
    var style = document.createElement('style');
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);

    // Byg widget HTML
    var widget = document.createElement('div');
    widget.className = 'belgium-widget collapsed ' + config.side;
    widget.setAttribute('role', 'button');
    widget.setAttribute('aria-label', config.title);
    widget.setAttribute('tabindex', '0');

    widget.innerHTML = [
        '<div class="belgium-widget__inner">',
        '  <div class="belgium-widget__flag">',
        '    <div class="belgium-widget__stripe belgium-widget__stripe--black"></div>',
        '    <div class="belgium-widget__stripe belgium-widget__stripe--yellow"></div>',
        '    <div class="belgium-widget__stripe belgium-widget__stripe--red"></div>',
        '  </div>',
        '  <div class="belgium-widget__panel">',
        '    <h3 class="belgium-widget__title">' + config.title + '</h3>',
        '    <p class="belgium-widget__subtitle">' + config.subtitle + '</p>',
        '  </div>',
        '</div>',
        '<p class="belgium-widget__hint">Klik for at læse mere →</p>'
    ].join('');

    // Åbn target URL i nyt vindue
    function openTarget() {
        window.open(config.targetUrl, '_blank', 'noopener,noreferrer');
    }

    // Events
    widget.addEventListener('mouseenter', function () {
        widget.classList.remove('collapsed');
        widget.classList.add('expanded');
    });
    widget.addEventListener('mouseleave', function () {
        widget.classList.remove('expanded');
        widget.classList.add('collapsed');
    });
    widget.addEventListener('click', openTarget);
    widget.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openTarget();
        }
    });

    document.body.appendChild(widget);
})();