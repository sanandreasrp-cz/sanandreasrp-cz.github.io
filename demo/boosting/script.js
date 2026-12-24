const resourceName = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'ec_boosting';

function post(endpoint, data) {
    return fetch(`https://${resourceName}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify(data || {}),
    }).then((res) => res.json()).catch(() => null);
}

const $ = (id) => document.getElementById(id);
const app = $('boosting-app');

let state = {};
let currentLocales = {};
let currentPage = 'boosting';
let isOpen = false;
let busy = false;
let refreshRequested = false;
let pendingCancel = false;
let nearbyPlayers = [];
let nearbyFetchedAt = 0;
let nearbyLoading = false;

const NEARBY_REFETCH_MS = 1000;
const PREVIEW_DELAY_MS = 450;
let previewTimer = null;

function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

function _L(key, fallback) {
    return currentLocales[key] || fallback || key;
}

function _Lf(key, ...args) {
    let text = _L(key);
    args.forEach((arg) => { text = text.replace('%s', arg); });
    return text;
}

function translateDOM() {
    document.querySelectorAll('[data-locale]').forEach((el) => {
        const key = el.getAttribute('data-locale');
        if (currentLocales[key]) el.textContent = currentLocales[key];
    });
    document.querySelectorAll('[data-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-placeholder');
        if (currentLocales[key]) el.placeholder = currentLocales[key];
    });
}

function safeColor(hex, fallback) {
    return /^#[0-9a-f]{6}$/i.test(hex || '') ? hex : fallback;
}

function hexToRgba(hex, alpha) {
    const value = safeColor(hex, '#9ca3af').slice(1);
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function formatMoney(n) {
    return '$' + Number(n || 0).toLocaleString('en-US');
}

function formatTime(totalSeconds) {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}

function emptyNotice(icon, text) {
    return `<div class="empty-notice sp-empty"><i class="fas ${esc(icon)}"></i><span>${esc(text)}</span></div>`;
}

function fillAvatar(el, url, fallback) {
    el.classList.remove('has-image');

    if (typeof fallback === 'string') {
        el.textContent = fallback;
    } else {
        el.replaceChildren(fallback);
    }

    if (!url) return;

    const img = document.createElement('img');
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('load', () => el.classList.add('has-image'));
    img.addEventListener('error', () => {
        if (!img.dataset.retried) {
            img.dataset.retried = '1';
            img.referrerPolicy = 'strict-origin-when-cross-origin';
            img.src = url;
            return;
        }

        if (img.dataset.proxied || !/^https:\/\/i\.imgur\.com\//i.test(url)) return img.remove();

        img.dataset.proxied = '1';
        post('proxyAvatar', { url }).then((reply) => {
            if (reply && reply.success && img.isConnected) img.src = reply.data;
            else img.remove();
        });
    });
    img.src = url;
    el.appendChild(img);
}

function hydrateAvatars(root) {
    root.querySelectorAll('[data-avatar]').forEach((el) => {
        fillAvatar(el, el.dataset.avatar, el.dataset.fallback || '');
    });
}

function initialOf(name) {
    return (name || '?').charAt(0).toUpperCase();
}

function badge(classId, color, large) {
    return `<span class="class-badge sp-icon ${large ? 'large' : ''}">${esc(classId)}</span>`;
}

function toolImage(item) {
    if (!state.imagePath) return '';
    return `<img src="${esc(state.imagePath.replace('%s', item))}" alt="">`;
}

function crewOf() {
    return state.crew || { size: 1, maxSize: 1, isLeader: true, locked: false, members: [] };
}

function renderPage() {
    $('pageBoosting').classList.toggle('active', currentPage === 'boosting');
    $('pageProfile').classList.toggle('active', currentPage === 'profile');

    document.querySelectorAll('.dock-item').forEach((item) => {
        item.classList.toggle('active', item.dataset.page === currentPage);
        item.setAttribute('aria-label', _L(item.dataset.page === 'boosting' ? 'ui_tab_boostings' : 'ui_tab_profile'));
    });

    $('pageTitle').textContent = _L(currentPage === 'boosting' ? 'ui_tab_boostings' : 'ui_tab_profile');
}

function renderProfile() {
    const p = state.player;
    if (!p) return;

    const maxed = p.nextXp == null;
    const total = p.completed + p.failed;

    $('levelChip').textContent = `${_L('ui_level')} ${p.level}`;
    fillAvatar($('levelBadge'), p.avatar, String(p.level));
    $('avatarLevel').textContent = p.level;
    $('avatarLevel').classList.toggle('hidden', !p.avatar);

    const dockIcon = document.createElement('i');
    dockIcon.className = 'fas fa-user';
    fillAvatar($('dockProfileIcon'), p.avatar, dockIcon);

    $('profileLevel').textContent = p.level;
    $('profileName').textContent = p.name;
    $('xpText').textContent = maxed ? _L('ui_max_level') : _Lf('ui_xp_progress', p.xp, p.nextXp);

    const span = maxed ? 1 : p.nextXp - p.levelXp;
    const pct = maxed ? 100 : Math.min(100, Math.max(0, ((p.xp - p.levelXp) / span) * 100));
    $('xpFill').style.width = `${pct}%`;

    $('statCompleted').textContent = p.completed;
    $('statFailed').textContent = p.failed;
    $('statRate').textContent = `${total > 0 ? Math.round((p.completed / total) * 100) : 0}%`;
    $('statEarned').textContent = formatMoney(p.earned);
}

function renderClasses() {
    $('classList').innerHTML = (state.classes || []).map((c) => `
        <div class="class-item ${c.unlocked ? '' : 'locked'}">
            ${badge(c.id, c.color)}
            <span class="class-name">${esc(c.label)}</span>
            <span class="class-level">${esc(_Lf('ui_class_unlock', c.minLevel))}</span>
        </div>
    `).join('');
}

function renderRefresh() {
    $('refreshText').textContent = _Lf('ui_refresh_in', formatTime(state.refreshIn || 0));
}

function memberHtml(m, canKick) {
    const kick = canKick && !m.you
        ? `<button class="sp-iconbtn kick-btn" type="button" data-id="${esc(m.id)}" aria-label="${esc(_L('ui_remove_member'))}"><i class="fas fa-user-xmark"></i></button>`
        : '';

    return `
        <div class="member">
            <div class="member-avatar avatar-fill" data-avatar="${esc(m.avatar || '')}" data-fallback="${esc(initialOf(m.name))}"></div>
            <div class="member-info">
                <span class="member-name">${esc(m.name)}</span>
                <span class="member-meta">
                    ${m.leader ? `<i class="fas fa-crown" title="${esc(_L('ui_leader'))}"></i>` : ''}
                    <span>${esc(_L('ui_level'))} ${esc(m.level)}${m.you ? ` &middot; ${esc(_L('ui_you'))}` : ''}</span>
                </span>
            </div>
            ${kick}
        </div>
    `;
}

function renderCrew() {
    const crew = crewOf();
    const enabled = crew.maxSize > 1;

    $('crewPanel').classList.toggle('hidden', !enabled);
    $('pageBoosting').classList.toggle('no-crew', !enabled);
    if (!enabled) return;

    const canKick = crew.isLeader && !crew.locked;
    const slots = crew.members.map((m) => memberHtml(m, canKick));

    for (let index = crew.size; index < crew.maxSize; index++) {
        slots.push(`<div class="member empty"><i class="fas fa-user-plus"></i><span>${esc(_L('ui_empty_slot'))}</span></div>`);
    }

    $('crewCount').textContent = `${crew.size} / ${crew.maxSize}`;
    $('yourId').textContent = _Lf('ui_your_id', state.player ? state.player.id : '');
    $('memberList').innerHTML = slots.join('');
    hydrateAvatars($('memberList'));

    $('inviteRow').classList.toggle('hidden', !(crew.isLeader && !crew.locked && crew.size < crew.maxSize));
    $('leaveBtn').classList.toggle('hidden', !(crew.size > 1 && !crew.locked));
    $('crewLockedNote').classList.toggle('hidden', !(crew.size > 1 && crew.locked));
    $('splitHint').classList.toggle('hidden', crew.size <= 1);

    const invites = crew.size <= 1 ? (state.invites || []) : [];
    $('invitesBox').classList.toggle('hidden', invites.length === 0);
    $('inviteList').innerHTML = invites.map((invite) => `
        <div class="invite-item">
            <span>${esc(_Lf('ui_invite_from', invite.from))}</span>
            <div class="invite-actions">
                <button class="sp-btn is-primary is-sm answer-btn" type="button" data-crew="${esc(invite.crewId)}" data-accept="1">${esc(_L('ui_accept'))}</button>
                <button class="sp-btn is-sm answer-btn" type="button" data-crew="${esc(invite.crewId)}" data-accept="0">${esc(_L('ui_decline'))}</button>
            </div>
        </div>
    `).join('');

    $('memberList').querySelectorAll('.kick-btn').forEach((btn) => {
        btn.addEventListener('click', () => runCrewAction('kick', { target: Number(btn.dataset.id) }));
    });

    $('inviteList').querySelectorAll('.answer-btn').forEach((btn) => {
        btn.addEventListener('click', () => runCrewAction('answerInvite', {
            crewId: Number(btn.dataset.crew),
            accept: btn.dataset.accept === '1',
        }));
    });
}

async function runCrewAction(endpoint, data) {
    if (busy) return null;
    busy = true;
    const reply = await post(endpoint, data);
    busy = false;
    return reply;
}

function renderActive() {
    const section = $('activeSection');
    const a = state.active;

    if (!a) {
        section.classList.add('hidden');
        section.innerHTML = '';
        return;
    }

    const icons = state.stageIcons || {};
    const steps = a.stages.map((id, index) => {
        const done = a.delivery || index < a.stageIndex - 1;
        const current = !a.delivery && index === a.stageIndex - 1;
        return `<div class="step ${done ? 'done' : ''} ${current ? 'current' : ''}">
            <i class="fas ${esc(icons[id] || 'fa-circle')}"></i><span>${esc(_L('stage_' + id))}</span>
        </div>`;
    });

    steps.push(`<div class="step ${a.delivery ? 'current' : ''}">
        <i class="fas fa-flag-checkered"></i><span>${esc(_L('stage_delivery'))}</span>
    </div>`);

    const cancel = crewOf().isLeader
        ? `<button class="sp-btn is-danger" id="cancelBtn" type="button"><i class="fas fa-ban"></i> ${esc(_L('ui_cancel_contract'))}</button>`
        : '';

    section.classList.remove('hidden');
    section.innerHTML = `
        <div class="active-head">
            ${badge(a.class, a.color, true)}
            <div class="active-title">
                <span class="active-label">${esc(_L('ui_active_contract'))}</span>
                <span class="active-vehicle">${esc(a.label)}</span>
            </div>
            <div class="active-meta">
                <div class="meta"><span class="meta-label">${esc(_L('ui_plate'))}</span><span class="meta-value">${esc(a.plate)}</span></div>
                <div class="meta"><span class="meta-label">${esc(_L('ui_time_left'))}</span><span class="meta-value" id="activeTimer">${esc(formatTime(a.remaining))}</span></div>
            </div>
        </div>
        <div class="steps">${steps.join('')}</div>
        <div class="active-actions">
            <button class="sp-btn" id="locateBtn" type="button"><i class="fas fa-location-dot"></i> ${esc(_L('ui_locate'))}</button>
            ${cancel}
        </div>
    `;

    $('locateBtn').addEventListener('click', () => post('locate', {}));

    const cancelBtn = $('cancelBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', () => $('confirmModal').classList.add('show'));
}

function renderContracts() {
    const list = $('contractList');
    const crew = crewOf();

    if (!crew.isLeader) {
        list.innerHTML = emptyNotice('fa-user-lock', _L('ui_leader_only'));
        return;
    }

    const contracts = state.contracts || [];

    if (contracts.length === 0) {
        list.innerHTML = emptyNotice('fa-car-side', _L('ui_no_contracts'));
        return;
    }

    const grouped = crew.size > 1;

    list.innerHTML = contracts.map((c) => {
        const tools = c.tools.map((t) => `
            <div class="tool ${t.have ? '' : 'missing'}">
                <span class="tool-icon"><i class="fas fa-toolbox"></i>${toolImage(t.item)}</span>
                <span>${esc(t.label)}${t.count > 1 ? ` x${esc(t.count)}` : ''}</span>
            </div>
        `).join('');

        let note = '';
        if (c.locked) {
            const key = grouped ? 'ui_locked_crew_level' : 'ui_locked_level';
            note = `<div class="card-note"><i class="fas fa-lock"></i>${esc(_Lf(key, c.minLevel))}</div>`;
        } else if (!c.policeOk) {
            note = `<div class="card-note"><i class="fas fa-user-shield"></i>${esc(_Lf('ui_police_needed', c.minPolice))}</div>`;
        } else if (!c.hasTools) {
            note = `<div class="card-note"><i class="fas fa-screwdriver-wrench"></i>${esc(_L('ui_missing_tools'))}</div>`;
        }

        const share = grouped
            ? `<span class="reward-sub">${esc(_Lf('ui_share_each', formatMoney(c.share)))}</span>`
            : '';

        const canAccept = !c.locked && c.policeOk && c.hasTools && !state.active;

        return `
            <article class="contract-card sp-card is-hover ${c.locked ? 'locked' : ''}">
                <div class="card-top">
                    ${badge(c.class, c.color, true)}
                    <div class="card-title">
                        <span class="vehicle-name">${esc(c.label)}</span>
                        <span class="class-name-sub">${esc(c.classLabel)}</span>
                    </div>
                </div>
                <div class="rewards">
                    <div class="reward"><span class="reward-label">${esc(_L('ui_payout'))}</span><span class="reward-value money">${esc(formatMoney(c.payout))}</span>${share}</div>
                    <div class="reward"><span class="reward-label">XP</span><span class="reward-value">${esc(_Lf('ui_xp_value', c.xp))}</span></div>
                </div>
                <div>
                    <div class="tools-title">${esc(_L('ui_tools'))}</div>
                    <div class="tool-list">${tools}</div>
                </div>
                ${note}
                <button class="sp-btn is-primary is-block accept-btn" type="button" data-id="${esc(c.id)}" ${canAccept ? '' : 'disabled'}>${esc(_L('ui_accept'))}</button>
            </article>
        `;
    }).join('');

    list.querySelectorAll('.tool-icon img').forEach((img) => {
        const markLoaded = () => img.parentElement.classList.add('has-image');
        img.addEventListener('error', () => img.remove());
        img.addEventListener('load', markLoaded);
        if (img.complete && img.naturalWidth > 0) markLoaded();
    });

    list.querySelectorAll('.accept-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (busy) return;
            busy = true;
            list.querySelectorAll('.accept-btn').forEach((b) => { b.disabled = true; });
            await post('accept', { id: Number(btn.dataset.id) });
            busy = false;
            renderContracts();
        });
    });
}

function closeNearby() {
    $('nearbyList').classList.remove('open');
}

function renderNearby() {
    const list = $('nearbyList');
    const input = $('inviteInput');
    const query = input.value.trim();
    const matches = nearbyPlayers.filter((p) => !query || String(p.id).startsWith(query));

    if (document.activeElement !== input || matches.length === 0) {
        closeNearby();
        return;
    }

    list.innerHTML = matches.map((p) => `
        <div class="nearby-item" data-id="${esc(p.id)}">
            <div class="nearby-avatar avatar-fill" data-avatar="${esc(p.avatar || '')}" data-fallback="${esc(initialOf(p.name))}"></div>
            <div class="nearby-info">
                <span class="nearby-name">${esc(p.name)}</span>
                <span class="nearby-meta">${esc(_Lf('ui_nearby_meta', p.id, p.distance))}</span>
            </div>
        </div>
    `).join('');

    hydrateAvatars(list);

    list.querySelectorAll('.nearby-item').forEach((item) => {
        item.addEventListener('mousedown', (e) => e.preventDefault());
        item.addEventListener('click', () => {
            input.value = item.dataset.id;
            closeNearby();
        });
    });

    list.classList.add('open');
}

async function loadNearby() {
    if (nearbyLoading) return;

    if (Date.now() - nearbyFetchedAt < NEARBY_REFETCH_MS) {
        renderNearby();
        return;
    }

    nearbyLoading = true;
    const reply = await post('getNearby', {});
    nearbyLoading = false;
    nearbyFetchedAt = Date.now();

    if (reply && reply.success) {
        nearbyPlayers = Array.isArray(reply.players) ? reply.players : [];
    }

    renderNearby();
}

function previewUrl(value) {
    const link = value.trim();
    if (!link) return state.defaultAvatar || '';

    const match = link.match(/^https?:\/\/(?:www\.|m\.|i\.)?imgur\.com\/(\w+)(?:\.(\w+))?(?:[?#].*)?$/i);
    if (!match) return link;

    return `https://i.imgur.com/${match[1]}.${(match[2] || 'png').toLowerCase()}`;
}

function updateLoginPreview() {
    const icon = document.createElement('i');
    icon.className = 'fas fa-user';
    fillAvatar($('loginAvatar'), previewUrl($('loginAvatarInput').value), icon);
}

function renderLogin() {
    const needsSetup = !!(state.player && state.player.needsSetup);
    const screen = $('loginScreen');
    const wasShown = screen.classList.contains('show');

    screen.classList.toggle('show', needsSetup);
    if (!needsSetup || wasShown) return;

    const limits = state.limits || {};
    $('loginUsername').maxLength = limits.usernameMax || 20;
    $('loginAvatarInput').maxLength = limits.avatarMax || 255;
    $('loginUsername').value = '';
    $('loginAvatarInput').value = '';
    $('loginError').classList.add('hidden');
    updateLoginPreview();
    setTimeout(() => $('loginUsername').focus(), 50);
}

async function saveLogin() {
    const username = $('loginUsername').value.trim();

    if (!username) {
        $('loginError').textContent = _L('ui_login_name_required');
        $('loginError').classList.remove('hidden');
        $('loginUsername').focus();
        return;
    }

    $('loginError').classList.add('hidden');

    const reply = await runCrewAction('saveProfile', {
        username,
        avatar: $('loginAvatarInput').value,
    });

    if (reply && reply.success) $('loginScreen').classList.remove('show');
}

function openProfileModal() {
    const p = state.player || {};
    const limits = state.limits || {};

    $('usernameInput').maxLength = limits.usernameMax || 20;
    $('avatarInput').maxLength = limits.avatarMax || 255;
    $('usernameInput').value = p.username || '';
    $('avatarInput').value = p.avatar === state.defaultAvatar ? '' : (p.avatar || '');

    $('profileModal').classList.add('show');
    $('usernameInput').focus();
}

async function saveProfile() {
    const reply = await runCrewAction('saveProfile', {
        username: $('usernameInput').value,
        avatar: $('avatarInput').value,
    });

    if (reply && reply.success) $('profileModal').classList.remove('show');
}

function renderAll() {
    renderLogin();
    renderPage();
    renderProfile();
    renderClasses();
    renderRefresh();
    renderCrew();
    renderActive();
    renderContracts();
}

function openApp() {
    isOpen = true;
    nearbyPlayers = [];
    nearbyFetchedAt = 0;
    closeNearby();
    app.style.display = 'flex';
    setTimeout(() => app.classList.add('show'), 10);
}

function hideApp() {
    isOpen = false;
    app.classList.remove('show');
    $('confirmModal').classList.remove('show');
    $('profileModal').classList.remove('show');
    $('loginScreen').classList.remove('show');
    closeNearby();
    setTimeout(() => { if (!isOpen) app.style.display = 'none'; }, 300);
}

function requestClose() {
    post('close', {});
    hideApp();
}

function applyData(data) {
    if (!data) return;
    state = data;
    refreshRequested = false;
    if (data.locales) currentLocales = data.locales;

    const now = Date.now();
    (state.invites || []).forEach((invite) => { invite.expiresAt = now + invite.expiresIn * 1000; });

    translateDOM();
    renderAll();
}

async function sendInvite() {
    const input = $('inviteInput');
    const target = Number(input.value.trim());
    if (!Number.isInteger(target) || target <= 0) return;

    const reply = await runCrewAction('invite', { target });
    if (reply && reply.success) {
        input.value = '';
        nearbyFetchedAt = 0;
        closeNearby();
    }
}

window.addEventListener('message', (event) => {
    const message = event.data;
    if (!message || !message.action) return;

    if (message.action === 'open') {
        applyData(message.data);
        openApp();
    } else if (message.action === 'update') {
        applyData(message.data);
    } else if (message.action === 'close') {
        hideApp();
    }
});

document.querySelectorAll('.dock-item').forEach((item) => {
    item.addEventListener('click', () => {
        currentPage = item.dataset.page;
        renderPage();
    });
});

$('closeBtn').addEventListener('click', requestClose);

$('inviteBtn').addEventListener('click', sendInvite);

$('inviteInput').addEventListener('focus', loadNearby);
$('inviteInput').addEventListener('click', loadNearby);
$('inviteInput').addEventListener('input', renderNearby);
$('inviteInput').addEventListener('blur', closeNearby);

$('editProfileBtn').addEventListener('click', openProfileModal);
$('profileCancelBtn').addEventListener('click', () => $('profileModal').classList.remove('show'));
$('profileSaveBtn').addEventListener('click', saveProfile);

$('loginSaveBtn').addEventListener('click', saveLogin);
$('loginCloseBtn').addEventListener('click', requestClose);

$('loginAvatarInput').addEventListener('input', () => {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(updateLoginPreview, PREVIEW_DELAY_MS);
});

[$('loginUsername'), $('loginAvatarInput')].forEach((input) => {
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveLogin();
    });
});

[$('usernameInput'), $('avatarInput')].forEach((input) => {
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveProfile();
    });
});

$('inviteInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendInvite();
});

$('leaveBtn').addEventListener('click', () => runCrewAction('leaveCrew', {}));

$('confirmNoBtn').addEventListener('click', () => $('confirmModal').classList.remove('show'));

$('confirmYesBtn').addEventListener('click', async () => {
    if (pendingCancel) return;
    pendingCancel = true;
    $('confirmModal').classList.remove('show');
    await post('cancel', {});
    pendingCancel = false;
});

document.addEventListener('keydown', (e) => {
    if (!isOpen || e.key !== 'Escape') return;

    if ($('profileModal').classList.contains('show')) {
        $('profileModal').classList.remove('show');
    } else if ($('confirmModal').classList.contains('show')) {
        $('confirmModal').classList.remove('show');
    } else if ($('nearbyList').classList.contains('open')) {
        closeNearby();
    } else {
        requestClose();
    }
});

setInterval(() => {
    if (!isOpen) return;

    if (state.active) {
        state.active.remaining = Math.max(0, state.active.remaining - 1);
        const timer = $('activeTimer');
        if (timer) timer.textContent = formatTime(state.active.remaining);
    }

    if (state.invites && state.invites.some((invite) => invite.expiresAt <= Date.now())) {
        state.invites = state.invites.filter((invite) => invite.expiresAt > Date.now());
        renderCrew();
    }

    if (state.refreshIn != null) {
        state.refreshIn = Math.max(0, state.refreshIn - 1);
        renderRefresh();

        if (state.refreshIn === 0 && !refreshRequested) {
            refreshRequested = true;
            post('refresh', {});
        }
    }
}, 1000);
