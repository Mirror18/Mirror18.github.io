/* Cyber code blocks: copy button + pinned line-number gutter */
(function () {
    'use strict';

    function codeText(fig) {
        var code = fig.querySelector('pre code');
        if (!code) return '';
        var clone = code.cloneNode(true);
        var rows = clone.querySelector('.line-numbers-rows');
        if (rows) rows.remove();
        var text = clone.textContent || '';
        return text.replace(/\n+$/, '');
    }

    function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        return ok;
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(
                function () { return true; },
                function () { return fallbackCopy(text); }
            );
        }
        return Promise.resolve(fallbackCopy(text));
    }

    function feedback(btn, ok) {
        var textEl = btn.querySelector('.code-block__copy-text');
        var icon = btn.querySelector('i');
        if (!btn.getAttribute('data-label')) {
            btn.setAttribute('data-label', textEl ? textEl.textContent : '复制');
        }
        var original = btn.getAttribute('data-label');
        if (textEl) textEl.textContent = ok ? '已复制' : '复制失败';
        if (icon) icon.className = ok ? 'fas fa-check' : 'fas fa-times';
        btn.classList.toggle('is-done', !!ok);
        window.clearTimeout(btn._codeCopyTimer);
        btn._codeCopyTimer = window.setTimeout(function () {
            if (textEl) textEl.textContent = original;
            if (icon) icon.className = 'fas fa-copy';
            btn.classList.remove('is-done');
        }, 1600);
    }

    document.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-code-copy]') : null;
        if (!btn) return;
        var fig = btn.closest('.code-block');
        if (!fig) return;
        copyText(codeText(fig)).then(function (ok) { feedback(btn, ok); });
    });

    // keep the line-number gutter pinned while the code scrolls horizontally
    function wireGutter(pre) {
        var rows = pre.querySelector('.line-numbers-rows');
        if (!rows) return;
        var sync = function () {
            var x = pre.scrollLeft || 0;
            rows.style.transform = x ? 'translate3d(' + x + 'px,0,0)' : '';
        };
        pre.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('resize', sync, { passive: true });
        sync();
    }

    function init() {
        var pres = document.querySelectorAll('.code-block pre');
        for (var i = 0; i < pres.length; i++) wireGutter(pres[i]);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
