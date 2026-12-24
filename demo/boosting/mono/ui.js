(function () {
    var menu = null;
    var owner = null;

    function close() {
        if (menu) menu.remove();
        menu = null;
        owner = null;
    }

    function choose(select, index) {
        close();
        if (select.selectedIndex === index) return;
        var setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
        setter.call(select, select.options[index].value);
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function open(select) {
        close();
        owner = select;
        menu = document.createElement('div');
        menu.className = 'mono-menu';
        ['mousedown', 'mouseup', 'click'].forEach(function (type) {
            menu.addEventListener(type, function (e) { e.stopPropagation(); });
        });

        Array.prototype.forEach.call(select.options, function (option, index) {
            var item = document.createElement('button');
            item.type = 'button';
            item.className = 'mono-item' + (index === select.selectedIndex ? ' on' : '');
            item.textContent = option.textContent;
            item.disabled = option.disabled;
            item.addEventListener('click', function () { choose(select, index); });
            menu.appendChild(item);
        });

        document.body.appendChild(menu);

        var box = select.getBoundingClientRect();
        var height = Math.min(menu.scrollHeight, 280);
        var below = window.innerHeight - box.bottom > height + 12;
        menu.style.minWidth = box.width + 'px';
        menu.style.left = Math.max(8, Math.min(box.left, window.innerWidth - menu.offsetWidth - 8)) + 'px';
        menu.style.top = (below ? box.bottom + 6 : Math.max(8, box.top - height - 6)) + 'px';
    }

    document.addEventListener('mousedown', function (e) {
        var select = e.target.closest && e.target.closest('select');
        if (select && !select.multiple && select.size <= 1 && !select.disabled) {
            e.preventDefault();
            if (owner === select) close();
            else {
                select.focus();
                open(select);
            }
            return;
        }
        if (menu && !menu.contains(e.target)) close();
    }, true);

    document.addEventListener('keydown', function (e) {
        if (menu && e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            close();
        } else if (!menu && e.target.tagName === 'SELECT' && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            open(e.target);
        }
    }, true);

    document.addEventListener('scroll', function (e) {
        if (menu && e.target !== menu) close();
    }, true);
    window.addEventListener('resize', close);
    window.addEventListener('message', function (e) {
        if (e.data && e.data.action === 'close') close();
    });

    new MutationObserver(function () {
        if (owner && (!owner.isConnected || !owner.getClientRects().length)) close();
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class'] });
})();
