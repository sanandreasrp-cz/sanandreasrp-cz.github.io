const { SITE, RULES, CHARGES } = window;
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (n) => `<i class="fa-solid fa-${n}" aria-hidden="true"></i>`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const plain = (v) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const view = $('view');
const BASE = new URL(document.baseURI).pathname;

const TYPES = { inform: ['circle-info', '#0088ff'], success: ['circle-check', '#00CC66'], warning: ['circle-exclamation', '#FFDD00'], error: ['circle-xmark', '#FF0033'] };
function notify({ title, description, type = 'inform', duration = 4000 }) {
    const [name, color] = TYPES[type];
    const box = document.createElement('div');
    box.className = 'notify';
    box.style.setProperty('--c', color);
    box.style.setProperty('--time', `${duration}ms`);
    box.innerHTML = `<span class="notify-ring"><svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="18" pathLength="100"/></svg>${icon(name)}</span><span class="notify-text"><b>${esc(title)}</b>${description ? `<small>${esc(description)}</small>` : ''}</span>`;
    $('notifies').append(box);
    while ($('notifies').children.length > 4) $('notifies').firstElementChild.remove();
    setTimeout(() => {
        box.classList.add('out');
        setTimeout(() => box.remove(), 400);
    }, duration);
}
function openDiscord() {
    if (!SITE.discord) return notify({ title: 'Discord', description: 'Odkaz na Discord zatím není nastavený.', type: 'error' });
    window.open(SITE.discord, '_blank', 'noopener');
}
function connect() {
    if (!SITE.connect) return notify({ title: 'Připojení', description: 'Adresa serveru bude brzy. Sleduj Discord.' });
    const command = `connect ${SITE.connect}`;
    const fail = () => notify({ title: 'Napiš do konzole F8', description: command, type: 'warning', duration: 7000 });
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(command).then(() => notify({ title: 'Zkopírováno', description: 'Vlož do konzole F8.', type: 'success' }), fail);
}
document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', b.dataset.act === 'discord' ? openDiscord : connect));

const wide = matchMedia('(min-width: 768px)');
function menu(open) {
    $('sheet').classList.toggle('open', open);
    $('burger').setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    onScroll();
}
function onScroll() {
    $('nav').classList.toggle('scrolled', scrollY > 10 && !$('sheet').classList.contains('open'));
}
$('burger').addEventListener('click', () => menu(!$('sheet').classList.contains('open')));
addEventListener('scroll', onScroll, { passive: true });
addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
wide.addEventListener('change', () => menu(false));
$('sheet').addEventListener('click', (e) => { if (e.target.closest('a, button')) menu(false); });
onScroll();

const LINES = {
    404: ['Tady nic není. Fakt. Dívala jsem se dvakrát.', 'Zabloudil jsi. Taxík stojí na tlačítku Domů.', 'Gratuluju, našel jsi místo, které neexistuje. Na to není ani postal.', 'Tuhle stránku někdo ukradl. Už jsem to nahlásila na 911.', 'GPS říká „za 200 metrů se otočte“. Poslechni ji.', 'Byla tady. Pak přijel restart.', '/do Je tu nějaká stránka? Ne. Ani trochu.', '/me pokrčí rameny, i když žádná nemá.', 'Jestli tu vidíš něco jiného než 404, jdi spát.', 'Forenzní tým nic nenašel. Jen otisky tvého prstu na klávese Enter.', 'Tohle je Cayo Perico internetu. Nikdo sem netrefí schválně.', '/do povedlo se najít stránku? /try NE', 'Neboj, o tomhle bloudění nikomu neřeknu. Za malý poplatek.', 'Stránka je na útěku. Má tři hvězdičky.', 'Tady je tak prázdno, že by se sem hodil gang tag. Ale to je zakázané.', 'Chyba 404. Mrak 1. Ty 0.', 'Ztratil ses jako klíčky od kradeného auta.', 'Nic tu není. Ani NPC.', 'Jestli hledáš výkupné, tady ho neschovali.', 'Vrať se domů. Máma volala. Teda já.'],
    home: ['Ahoj, já jsem Cloudy! Klikni na mě, mám toho na srdci hodně.', 'Jsem mrak. Na otázky ohledně počasí neodpovídám, je to osobní.', 'Tip: jméno měj stejné na Discordu, Steamu i FiveM.', 'Restart za 10 minut? Schovej paklíč, je peacetime.', 'Viděla jsem tě běžet a skákat. Nedělej to. BunnyHop je zakázaný.', 'Peníze nejsou všechno. Ale na pokutu se hodí.', 'Kdyby se ptali, já u té loupeže nebyla. Byla jsem tady, na webu.', 'Máš řidičák? Ne ten z GTA. Ten náš.', 'Zkus zatáhnout za kartičku někoho z týmu. Nebude se zlobit. Asi.', 'Ten glóbus se dá točit. Nepřeháněj to, motá se mi hlava.', 'Policie tě nezastavila? Tak to ještě nejsi dost dlouho ve městě.', 'Jsem mrak. Když pršíš, nevolej mě, volej hydroizolaci.', 'Hledáš práci? Zkus cokoliv, kde po tobě nestřílí.', 'Pás! Vždycky pás. Já vím, mraky ho nepotřebují.', 'Tablet dole funguje. Auta ti z něj ale domů nepřijdou.', 'Rukojmí není kamarád. Ani když ti dá pětihvězdičkové hodnocení.', 'Pokud čteš všechny moje hlášky, máme společný problém s volným časem.', 'Připoj se na Discord. Mám tam kamarády. Dobře, jednoho.', 'Dneska je krásný den na to nepřijít o řidičák.', 'Kdo se zeptá „jsi RP?“, ten to právě pokazil.'],
    pravidla: ['Přečti si to. Já vím, je toho hodně. Já to četla dvakrát a to nemám ruce.', 'Fear RP: když na tebe míří zbraň, nejsi John Wick.', 'Výkupné je maximálně 10 000 $. I kdyby tvůj rukojmí byl fakt super.', '„Vidím hráče a střílím“ není RP důvod. Ani když má ošklivou bundu.', 'Gang může mít nejvýš 20 lidí. Babička se nepočítá, pokud nestřílí.'],
    zakony: ['Listuj v klidu. Vědět, co zákon říká, je levnější než to zjistit.', 'Policii řekni pravé jméno. Falešné je další paragraf.', 'Pás si zapni. Stojí to méně než pokuta a o hodně méně než nemocnice.', 'Já nic neviděla. Ale forenzní laboratoř ano.', 'Úplatek je taky trestný čin. I když nabízíš koblihy.'],
};
const cloudy = $('cloudy');
let lines = LINES.home;
let bag = [];
let spoken = '';
function nextLine() {
    if (!bag.length) bag = lines.filter((l) => l !== spoken).sort(() => Math.random() - 0.5);
    spoken = bag.pop() || lines[0];
    return spoken;
}
let muted = false;
let faceTimer;
let bubbleTimer;
function face(name, time) {
    $('face').src = `assets/img_${name}.png`;
    clearTimeout(faceTimer);
    faceTimer = setTimeout(() => { $('face').src = 'assets/img_idle.png'; }, time);
}
function say(text) {
    if (muted) return;
    cloudy.classList.add('quiet');
    setTimeout(() => { $('say').textContent = text; cloudy.classList.remove('quiet'); }, 180);
    face('notify', 900);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => cloudy.classList.add('quiet'), 7000);
}
$('buddy').addEventListener('click', () => {
    muted = false;
    say(nextLine());
    setTimeout(() => face('wink', 600), 900);
});
$('hush').addEventListener('click', () => { muted = true; cloudy.classList.add('quiet'); });
setInterval(() => { if ($('face').src.endsWith('img_idle.png')) face('blink', 160); }, 4200);
['idle', 'blink', 'wink', 'notify'].forEach((n) => { new Image().src = `assets/img_${n}.png`; });

const head = (title, text) => `<header><h1>${title}</h1><p>${text}</p></header>`;
let cleanup = () => {};

function gallery() {
    const root = $('fan');
    const cards = [...root.querySelectorAll('.fan-card')];
    const dots = [...$('fan-dots').children];
    const count = cards.length;
    let current = Math.floor(count / 2);
    const place = () => {
        const step = root.clientWidth * (root.matches(':hover') ? 0.2 : 0.16);
        cards.forEach((card, i) => {
            let d = (i - current + count) % count;
            if (d > count / 2) d -= count;
            const far = Math.abs(d);
            card.style.transform = `translate(-50%, -50%) translate(${d * step}px, ${far * far * 12}px) rotate(${d * 7}deg) scale(${1 - far * 0.09})`;
            card.style.zIndex = 10 - far;
            card.style.opacity = far > 3 ? 0 : 1;
            card.style.filter = `brightness(${1 - Math.min(far, 3) * 0.18})`;
            card.tabIndex = far > 3 ? -1 : 0;
        });
        dots.forEach((dot, i) => dot.setAttribute('aria-current', i === current));
    };
    const go = (n) => { current = (n + count) % count; place(); };
    cards.forEach((card, i) => card.addEventListener('click', () => {
        if (i !== current) return go(i);
        $('zoom').querySelector('img').src = SITE.gallery[i];
        $('zoom').showModal();
    }));
    dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
    $('fan-prev').addEventListener('click', () => go(current - 1));
    $('fan-next').addEventListener('click', () => go(current + 1));
    $('gallery').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(current - 1); if (e.key === 'ArrowRight') go(current + 1); });
    root.addEventListener('mouseenter', place);
    root.addEventListener('mouseleave', place);
    $('zoom').addEventListener('click', () => $('zoom').close());
    const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        root.classList.add('open');
        place();
        seen.disconnect();
    }, { threshold: 0.35 });
    seen.observe(root);
    addEventListener('resize', place);
    return () => { seen.disconnect(); removeEventListener('resize', place); };
}

function partners() {
    const list = SITE.partners.length ? SITE.partners : [{ name: 'Tady může být tvoje značka', text: 'Chceš se stát partnerem serveru? Ozvi se nám přes ticket na Discordu.' }];
    const stack = $('stack');
    let n = 0;
    const draw = (from = 0) => {
        const p = list[n];
        stack.innerHTML = `${list.length > 1 ? '<i class="ghost-card two"></i><i class="ghost-card"></i>' : ''}<article class="partner" style="--from:${from}">
            ${p.logo ? `<img src="${esc(p.logo)}" alt="" draggable="false">` : `<span class="partner-mark">${icon('handshake')}</span>`}
            <h3>${esc(p.name)}</h3><p>${esc(p.text || '')}</p>
            <div class="partner-links">${p.store ? `<a class="btn primary" href="${esc(p.store)}" target="_blank" rel="noopener">${icon('bag-shopping')}Obchod</a>` : ''}${p.link ? `<a class="btn ${p.store ? 'outline' : 'primary'}" href="${esc(p.link)}" target="_blank" rel="noopener">${p.store ? '<i class="fa-brands fa-discord"></i>Discord' : 'Navštívit'}</a>` : ''}${SITE.partners.length ? '' : '<button type="button" class="btn primary" id="be-partner">Ozvat se na Discordu</button>'}</div></article>`;
        $('be-partner')?.addEventListener('click', openDiscord);
    };
    const go = (step) => { n = (n + step + list.length) % list.length; draw(step); };
    $('partner-nav').hidden = list.length < 2;
    $('partner-prev').addEventListener('click', () => go(-1));
    $('partner-next').addEventListener('click', () => go(1));
    let start = null;
    stack.addEventListener('pointerdown', (e) => {
        if (list.length < 2 || e.target.closest('a, button')) return;
        start = e.clientX;
        stack.setPointerCapture(e.pointerId);
    });
    stack.addEventListener('pointermove', (e) => {
        if (start === null) return;
        const card = stack.querySelector('.partner');
        card.style.transition = 'none';
        card.style.transform = `translateX(${e.clientX - start}px) rotate(${(e.clientX - start) / 24}deg)`;
    });
    const drop = (e) => {
        if (start === null) return;
        const moved = e.clientX - start;
        start = null;
        if (Math.abs(moved) > 90) return go(moved < 0 ? 1 : -1);
        stack.querySelector('.partner').removeAttribute('style');
    };
    stack.addEventListener('pointerup', drop);
    stack.addEventListener('pointercancel', drop);
    draw();
}

function home() {
    view.innerHTML = `<section class="hero">${SITE.images.map((u) => `<div class="slide" style="background-image:url('${esc(u)}')"></div>`).join('')}
        <div class="enter"><p>Český roleplay server na FiveM</p><h1 class="giant" data-echo="San Andreas">San Andreas</h1>
        <p>Tvoje postava, tvoje rozhodnutí, tvůj příběh.</p>
        <div class="actions"><button type="button" class="btn primary big" id="play">${icon('play')}Hrát teď</button><button type="button" class="btn big" id="join">Přidat se na Discord</button></div></div></section>
        <section class="page try"><h2>Vyzkoušej si boosting tablet</h2><p class="muted">Stejný jako ve hře. Přijmi zakázku a proklikej ji.</p>${tablet()}</section>
        <section class="page" id="gallery"><h2>Galerie</h2><p class="muted">Momentky z města. Klikni na prostřední pro zvětšení.</p>
        <div class="fan" id="fan">${SITE.gallery.map((u, i) => `<button type="button" class="fan-card" aria-label="Snímek ${i + 1}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join('')}</div>
        <div class="fan-nav"><button type="button" class="btn" id="fan-prev" aria-label="Předchozí">${icon('chevron-left')}</button><div id="fan-dots">${SITE.gallery.map((_, i) => `<button type="button" aria-label="Snímek ${i + 1}"></button>`).join('')}</div><button type="button" class="btn" id="fan-next" aria-label="Další">${icon('chevron-right')}</button></div>
        <dialog id="zoom"><img alt="Zvětšený snímek"></dialog></section>
<section class="globe" id="globe"><div class="globe-view"><canvas role="img" aria-label="Glóbus s mapou San Andreas"></canvas>
        <div class="globe-title"><h2>Celé město na dlani</h2><p class="muted">Scrolluj a přibliž se.</p></div>
        <div class="pins"></div>
        <div class="gui"><div class="gside"><form class="search postal">${icon('magnifying-glass')}<input type="search" inputmode="numeric" placeholder="Postal, např. 8052" aria-label="Hledat postal"></form>
        <nav class="places" aria-label="Místa">${PLACES.map(([n, i], k) => `<button type="button" data-k="${k}">${icon(i)}${n}</button>`).join('')}</nav></div>
        <div class="zoom-keys"><button type="button" class="btn" data-zoom="0.66" aria-label="Přiblížit">${icon('plus')}</button><button type="button" class="btn" data-zoom="1.5" aria-label="Oddálit">${icon('minus')}</button><button type="button" class="btn" data-zoom="0" aria-label="Výchozí pohled">${icon('expand')}</button></div>
        <p class="hint">Otoč tahem, přibliž přes Ctrl + kolečko</p><div class="spot" aria-live="polite" hidden></div></div>
        <div class="globe-map">${atlasHTML()}</div></div></section>
<section class="page"><div class="doors">${[['zakony', 'scale-balanced', 'Zákoník', 'Co který zákon říká a jaká máš práva.'], ['pravidla', 'book', 'Pravidla', 'Všechno na jednom místě i s hledáním.']].map(([to, i, t, d], n) => `<a class="door stagger" style="--i:${n}" href="${to}"><h2>${t}</h2><p>${d}</p>${icon(i)}</a>`).join('')}</div></section>`;
    view.insertAdjacentHTML('beforeend', `<section class="page partners"><h2>Partneři</h2><p class="muted">Lidé a projekty, se kterými spolupracujeme.</p><div class="stack" id="stack"></div><div class="fan-nav" id="partner-nav"><button type="button" class="btn" id="partner-prev" aria-label="Předchozí partner">${icon('chevron-left')}</button><button type="button" class="btn" id="partner-next" aria-label="Další partner">${icon('chevron-right')}</button></div></section><section class="page team" id="team"><h2>Náš tým</h2><p class="muted">Klikni na kartu pro otočení, nebo za ni zatáhni.</p><div class="rail" id="rail"></div><div class="rail-nav" id="rail-nav" hidden><button type="button" class="btn" id="rail-prev" aria-label="Předchozí">${icon('chevron-left')}</button><div class="rail-line"><i id="rail-pos"></i></div><button type="button" class="btn" id="rail-next" aria-label="Další">${icon('chevron-right')}</button></div></section>`);
    const unteam = team();
    partners();
    const unmount = mountTablet();
    $('play').addEventListener('click', connect);
    $('join').addEventListener('click', openDiscord);
    const ungallery = gallery();
    const unglobe = globe();
    const slides = [...view.querySelectorAll('.slide')];
    let n = 0;
    slides[0]?.classList.add('on');
    const timer = setInterval(() => { slides[n].classList.remove('on'); n = (n + 1) % slides.length; slides[n].classList.add('on'); }, 7000);
    cleanup = () => { clearInterval(timer); unmount(); ungallery(); unteam(); unglobe(); };
}

function rules(id) {
    const current = RULES.find((r) => r.id === id) || RULES[0];
    const at = RULES.indexOf(current);
    const block = ([k, t]) => `<div class="${k}">${esc(t)}</div>`;
    view.innerHTML = `<div class="docs has-toc">
        <aside class="side"><label class="search">${icon('magnifying-glass')}<input id="q" type="search" placeholder="Hledat v pravidlech" aria-label="Hledat v pravidlech"></label>
        <p class="side-title">Pravidla</p><nav>${RULES.map((r) => `<a href="pravidla/${r.id}"${r === current ? ' aria-current="page"' : ''}>${r.label} pravidla</a>`).join('')}</nav></aside>
        <article class="doc enter" id="doc"></article>
        <aside class="toc" id="toc"></aside></div>`;
    let spy;
    const draw = () => {
        const q = plain($('q').value.trim());
        const found = q ? RULES.flatMap((r) => r.sections.map((x) => ({ ...x, from: r.label }))).filter((x) => plain(`${x.t} ${x.body.map((b) => b[1]).join(' ')}`).includes(q)) : current.sections;
        const turn = (r, label, side) => (r ? `<a class="page-link ${side}" href="pravidla/${r.id}"><small>${label}</small><b>${r.label} pravidla</b></a>` : '<span></span>');
        $('doc').innerHTML = `<p class="muted">Pravidla serveru</p><h1>${q ? `Nalezeno: ${found.length}` : `${current.label} pravidla`}</h1>
            ${found.map((x, i) => `<section class="rule" id="r${i}"><h2>${esc(x.t)}${x.from ? ` <small>${x.from}</small>` : ''}</h2>${x.body.map(block).join('')}</section>`).join('') || '<p class="muted">Nic jsem nenašla. Zkus jiné slovo.</p>'}
            ${q ? '' : `<div class="pages">${turn(RULES[at - 1], 'Předchozí', 'prev')}${turn(RULES[at + 1], 'Další', 'next')}</div>`}`;
        $('toc').innerHTML = `<p class="side-title">Na této stránce</p>${found.map((x, i) => `<button type="button" data-to="r${i}">${esc(x.t)}</button>`).join('')}`;
        spy?.disconnect();
        const buttons = [...$('toc').querySelectorAll('button')];
        spy = new IntersectionObserver((entries) => entries.forEach((e) => {
            if (!e.isIntersecting) return;
            buttons.forEach((b) => b.classList.toggle('on', b.dataset.to === e.target.id));
            const on = $('toc').querySelector('.on');
            if (on) $('toc').scrollTop = on.offsetTop - $('toc').clientHeight / 2;
        }), { rootMargin: '-15% 0px -75% 0px' });
        view.querySelectorAll('.rule').forEach((el) => spy.observe(el));
        buttons[0]?.classList.add('on');
    };
    $('q').addEventListener('input', draw);
    $('toc').addEventListener('click', (e) => { const b = e.target.closest('[data-to]'); if (b) $(b.dataset.to).scrollIntoView({ behavior: 'smooth' }); });
    draw();
    cleanup = () => spy?.disconnect();
}

const slug = (code) => code.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const CHAPTERS = [
    ['Život a zdraví', '187 664/187 192(a) 240 242 243(b) 245(a)(1) 245(c) 422'],
    ['Svoboda', '207 236'],
    ['Majetek', '211 215 459 487 484/488 496 530.5 470 594 602 10851'],
    ['Úřady a pořádek', '69 148(a)(1) 148.5 148.9 67 4532 32 182 415 647(f)'],
    ['Zbraně', '417 25400 25850 29800 246 246.3'],
    ['Drogy', '11350 11351 11352 11357 11359'],
    ['Doprava', '22350 22348(b) 21453(a) 22450 21658(a) 23123 27315 22500 4000(a) 12500(a) 14601.1 23103 23109 23152(a) 23153 20002 20001 2800.1 2800.2'],
];
const BOOK = CHAPTERS.flatMap(([chapter, numbers]) => numbers.split(' ').map((n) => ({ ...CHARGES.find((c) => c.code.split(' ')[1] === n), ...window.LAWS[n], chapter })));
const RIGHTS = [
    ['Mlčet', 'Nemusíš vypovídat proti sobě. Řekni slušně, že chceš mlčet a mluvit s advokátem.'],
    ['Advokát', 'Po zatčení máš právo na právníka dřív, než začne výslech.'],
    ['Prohlídka', 'S dobrovolnou prohlídkou nemusíš souhlasit. Když ji policie přesto provede, neperej se a řeš to u soudu.'],
    ['Zastávka v autě', 'Zastav, ruce nech na volantu a na vyzvání ukaž řidičák a doklady.'],
    ['Natáčení', 'Policii smíš natáčet, pokud jí nepřekážíš.'],
];

const INFO = { 'Život a zdraví': ['zivot', 'heart-pulse'], Svoboda: ['svoboda', 'dove'], Majetek: ['majetek', 'sack-dollar'], 'Úřady a pořádek': ['urady', 'landmark'], Zbraně: ['zbrane', 'gun'], Drogy: ['drogy', 'capsules'], Doprava: ['doprava', 'car'] };

function laws(id) {
    const law = BOOK.find((c) => slug(c.code) === id);
    const chapter = law ? law.chapter : Object.keys(INFO).find((name) => INFO[name][0] === id);
    const card = (c, i) => `<a class="law-card stagger" style="--i:${Math.min(i, 12)}" href="zakony/${slug(c.code)}"><small>${esc(c.code)} · ${c.type}</small><b>${esc(c.name)}</b><p>${esc(c.says)}</p></a>`;
    const link = (to, label, on, extra = '') => `<a href="${to}"${on ? ' aria-current="page"' : ''}>${label}${extra}</a>`;
    view.innerHTML = `<div class="docs${law ? ' has-toc' : ''}">
        <aside class="side"><label class="search">${icon('magnifying-glass')}<input id="q" type="search" placeholder="Hledat zákon" aria-label="Hledat zákon"></label>
        <p class="side-title">Zákoník</p><nav>${link('zakony', 'Přehled', !id)}${link('zakony/prava', 'Tvoje práva', id === 'prava')}
        ${Object.entries(INFO).map(([name, [to, i]]) => link(`zakony/${to}`, `${icon(i)}${name}`, name === chapter, `<span>${BOOK.filter((c) => c.chapter === name).length}</span>`)).join('')}</nav></aside>
        <article class="doc wide enter" id="doc"></article>
        ${law ? `<aside class="toc"><p class="side-title">${law.chapter}</p>${BOOK.filter((c) => c.chapter === chapter).map((c) => link(`zakony/${slug(c.code)}`, esc(c.name), c === law)).join('')}</aside>` : ''}</div>`;
    const show = () => {
        if (law) {
            const list = BOOK.filter((c) => c.chapter === chapter);
            const at = list.indexOf(law);
            const turn = (c, label, side) => (c ? `<a class="page-link ${side}" href="zakony/${slug(c.code)}"><small>${label}</small><b>${esc(c.name)}</b></a>` : '<span></span>');
            return `<p class="muted">${esc(law.code)} · ${law.type}</p><h1>${esc(law.name)}</h1>
                <section class="says"><h3>Co zákon říká</h3><p>${esc(law.says)}</p></section>
                <section class="plain"><h3>Vysvětlení</h3><p>${esc(law.more)}</p></section>
                <div class="pages">${turn(list[at - 1], 'Předchozí', 'prev')}${turn(list[at + 1], 'Další', 'next')}</div>`;
        }
        if (chapter) return `<p class="muted">Zákoník</p><h1>${chapter}</h1><div class="law-grid">${BOOK.filter((c) => c.chapter === chapter).map(card).join('')}</div>`;
        if (id === 'prava') return `<p class="muted">Zákoník</p><h1>Tvoje práva</h1><div class="law-grid">${RIGHTS.map(([t, d]) => `<div class="law-card"><b>${t}</b><p class="full">${d}</p></div>`).join('')}</div><p class="muted note">Zákoník vychází z kalifornského práva a je zjednodušený pro hru. Pravidla serveru mají přednost.</p>`;
        return `<p class="muted">San Andreas</p><h1>Zákoník</h1><p class="lead">Vyber oblast, nebo hledej podle slova či čísla paragrafu.</p>
            <div class="areas">${Object.entries(INFO).map(([name, [to, i]], n) => `<a class="area stagger" style="--i:${n}" href="zakony/${to}">${icon(i)}<b>${name}</b><small>${BOOK.filter((c) => c.chapter === name).map((c) => c.name).slice(0, 3).join(', ')}</small></a>`).join('')}</div>`;
    };
    const draw = () => {
        const q = plain($('q').value.trim());
        if (!q) { $('doc').innerHTML = show(); return; }
        const found = BOOK.filter((c) => plain(`${c.code} ${c.name} ${c.says} ${c.more}`).includes(q));
        $('doc').innerHTML = `<h1>Nalezeno: ${found.length}</h1><div class="law-grid">${found.map(card).join('')}</div>${found.length ? '' : '<p class="muted">Takový zákon tu není. To neznamená, že je to povolené.</p>'}`;
    };
    $('q').addEventListener('input', draw);
    draw();
}

const screen = () => `<div class="screen-fit"><iframe src="demo/boosting/index.html" title="Ukázka boosting tabletu" width="1200" height="720"></iframe></div>`;
const tablet = () => `<div class="scroll3d" id="scroll3d"><div class="device" id="device">${screen()}</div></div>`;
function fit() {
    const box = view.querySelector('.screen-fit');
    const observer = new ResizeObserver(([entry]) => box.style.setProperty('--k', entry.contentRect.width / 1200));
    observer.observe(box);
    return () => observer.disconnect();
}
function mountTablet() {
    const stop = fit();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tilt = () => {
        const box = $('scroll3d').getBoundingClientRect();
        const away = (box.top + box.height / 2 - innerHeight / 2) / (innerHeight * 0.7);
        const amount = still ? 0 : Math.sign(away) * Math.min(1, Math.max(0, Math.abs(away) - 0.12));
        if (!amount) cloudy.classList.add('quiet');
        $('device').style.transform = amount ? `rotateX(${22 * amount}deg) scale(${1 - 0.08 * Math.abs(amount)})` : 'none';
    };
    addEventListener('scroll', tilt, { passive: true });
    addEventListener('resize', tilt);
    tilt();
    return () => { stop(); removeEventListener('scroll', tilt); removeEventListener('resize', tilt); };
}

const DAY = new Intl.DateTimeFormat('cs-CZ', { month: 'long', year: 'numeric' });
function team() {
    const rail = $('rail');
    const off = new AbortController();
    let stop = () => {};
    fetch('team.json', { signal: off.signal, cache: 'no-cache' }).then((r) => r.json()).then(({ members }) => {
        if (!members?.length) throw new Error('empty');
        rail.innerHTML = members.map((m, i) => `<div class="lanyard" style="--tone:${/^#[0-9a-f]{6}$/i.test(m.color) ? m.color : '#ffffff'};--i:${i % 8}">
            <i class="cord"></i><i class="clip"></i>
            <button type="button" class="badge" aria-pressed="false"><span class="front"><img src="${esc(m.avatar)}" alt="" draggable="false"><b>${esc(m.name)}</b><small>${esc(m.role)}</small></span>
            <span class="backside"><b>${esc(m.name)}</b><small>@${esc(m.username)}</small><small>${esc(m.role)}</small>${m.joined ? `<small>Na serveru od ${DAY.format(new Date(m.joined))}</small>` : ''}</span></button></div>`).join('');
        stop = swingRail(rail);
    }).catch((e) => {
        if (e.name !== 'AbortError') rail.innerHTML = '<p class="muted">Tým se tu brzy objeví.</p>';
    });
    return () => { off.abort(); stop(); };
}
function swingRail(rail) {
    const items = [...rail.querySelectorAll('.lanyard')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = items.map(() => ({ angle: 0, speed: 0 }));
    let frame = 0;
    let last = 0;
    const tick = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
        last = now;
        let moving = false;
        state.forEach((s, i) => {
            s.speed += (-26 * s.angle - 2.4 * s.speed) * dt;
            s.angle += s.speed * dt;
            const rest = Math.abs(s.angle) < 0.02 && Math.abs(s.speed) < 0.05;
            if (rest) { s.angle = 0; s.speed = 0; } else moving = true;
            items[i].style.transform = rest ? '' : `rotate(${s.angle}deg)`;
        });
        frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const push = (i, force) => {
        if (still || !state[i]) return;
        state[i].speed = Math.max(-30, Math.min(30, state[i].speed + force));
        if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    items.forEach((item, i) => {
        hang(item, (force) => push(i, force));
        item.addEventListener('pointerenter', (e) => {
            const force = e.movementX < 0 ? -14 : 14;
            push(i, force);
            push(i - 1, force * 0.3);
            push(i + 1, force * 0.3);
        });
    });
    const nav = $('rail-nav');
    const update = () => {
        const room = rail.scrollWidth - rail.clientWidth;
        nav.hidden = room < 2;
        if (room < 2) return;
        const size = rail.clientWidth / rail.scrollWidth;
        $('rail-pos').style.width = `${size * 100}%`;
        $('rail-pos').style.left = `${(rail.scrollLeft / room) * (1 - size) * 100}%`;
        $('rail-prev').disabled = rail.scrollLeft < 2;
        $('rail-next').disabled = rail.scrollLeft > room - 2;
    };
    let previous = rail.scrollLeft;
    rail.addEventListener('scroll', () => {
        const moved = rail.scrollLeft - previous;
        previous = rail.scrollLeft;
        items.forEach((_, i) => push(i, Math.max(-3, Math.min(3, moved * 0.06))));
        update();
    }, { passive: true });
    $('rail-prev').addEventListener('click', () => rail.scrollBy({ left: -rail.clientWidth * 0.7, behavior: 'smooth' }));
    $('rail-next').addEventListener('click', () => rail.scrollBy({ left: rail.clientWidth * 0.7, behavior: 'smooth' }));
    addEventListener('resize', update);
    update();
    const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        items.forEach((_, i) => setTimeout(() => push(i, i % 2 ? -18 : 18), i * 70));
        seen.disconnect();
    }, { threshold: 0.3 });
    seen.observe(rail);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); removeEventListener('resize', update); };
}

function hang(item, push) {
    const badge = item.querySelector('.badge');
    let start = null;
    let moved = false;
    badge.addEventListener('pointerdown', (e) => { start = e.clientY; moved = false; badge.setPointerCapture(e.pointerId); });
    badge.addEventListener('pointermove', (e) => {
        if (start === null) return;
        const pull = Math.max(0, Math.min(90, e.clientY - start));
        if (pull > 6) moved = true;
        item.classList.toggle('pulling', moved);
        item.style.setProperty('--pull', `${pull}px`);
    });
    const drop = () => {
        if (moved && start !== null) push(12);
        start = null;
        item.classList.remove('pulling');
        item.style.removeProperty('--pull');
    };
    badge.addEventListener('pointerup', drop);
    badge.addEventListener('pointercancel', drop);
    badge.addEventListener('click', () => {
        if (!moved) {
            badge.setAttribute('aria-pressed', item.classList.toggle('flipped'));
            push(8);
        }
        moved = false;
    });
}

const PLACES = [
    ['Policie Mission Row', 'shield-halved', 440, -982, 'Tady nahlásíš zločin, nebo se přihlásíš, když chceš nosit odznak.'],
    ['Nemocnice Pillbox', 'heart-pulse', 298, -584, 'Když se den nepovede, tady tě dají dohromady.'],
    ['Legion Square', 'users', 195, -935, 'Srdce města a dobré místo na seznámení.'],
    ['Autoškola', 'id-card', 239, -1381, 'Teorie i zkouška z jízdy. Tady začíná tvůj řidičák.'],
    ['Banka na náměstí', 'building-columns', 150, -1041, 'V sekci karet si vytvoříš platební kartu.'],
    ['Autosalon', 'car-side', -56, -1098, 'Nové auto, nebo aspoň testovací jízda.'],
    ['Letiště LSIA', 'plane', -1092, -2605, 'Tady začíná tvůj příběh ve městě.'],
    ['Banka v Paleto Bay', 'building-columns', -113, 6470, 'Klidná pobočka na severu. Zatím.'],
    ['Věznice Bolingbroke', 'handcuffs', 1692, 2566, 'Sem se jezdí jen jedním směrem. Většinou.'],
    ['Veřejné práce', 'broom', 939, -3196, 'Odpracuješ si, co jsi provedl.'],
];
const MAP = { x: -4140, y: 8400, w: 9000, h: 13500 };
const at = (x, y) => [x - MAP.x, MAP.y - y];
const TILES = ['0_0', '0_1', '1_0', '1_1', '2_0', '2_1'].map((name) => ({ src: `assets/map/${name}.jpg`, row: Number(name[0]), col: Number(name[2]) }));
const nearest = (x, y) => window.POSTALS.reduce((best, c) => (Math.hypot(c[1] - x, c[2] - y) < Math.hypot(best[1] - x, best[2] - y) ? c : best));
const atlasHTML = () => `<div class="atlas">
    <aside class="atlas-side"><form class="search postal">${icon('magnifying-glass')}<input type="search" inputmode="numeric" placeholder="Postal, např. 8052" aria-label="Hledat postal"></form>
    <nav class="places" aria-label="Místa">${PLACES.map(([n, i], k) => `<button type="button" data-k="${k}">${icon(i)}${n}</button>`).join('')}</nav></aside>
    <div class="chart"><svg role="img" aria-label="Mapa San Andreas s postaly"><image href="assets/map/base.jpg" width="9000" height="13500"/>${TILES.map((t) => `<image href="${t.src}" x="${t.col * 4500}" y="${t.row * 4500}" width="4502" height="4502"/>`).join('')}
    ${PLACES.map(([n, , x, y], k) => `<g class="pin" data-k="${k}" data-at="${at(x, y)}"><circle class="halo" r="16"/><circle r="8"/><title>${n}</title></g>`).join('')}
    <g class="pin drop" data-at="0,0" hidden><path d="M0 0C-4-10-12-14-12-24a12 12 0 1 1 24 0C12-14 4-10 0 0Z"/><circle cy="-24" r="4"/></g></svg>
    <div class="zoom-keys"><button type="button" class="btn" data-zoom="0.66" aria-label="Přiblížit">${icon('plus')}</button><button type="button" class="btn" data-zoom="1.5" aria-label="Oddálit">${icon('minus')}</button><button type="button" class="btn" data-zoom="0" aria-label="Celá mapa">${icon('expand')}</button></div>
    <p class="hint"></p><div class="spot" aria-live="polite" hidden></div></div></div>`;

function mountAtlas(root, { ctrlWheel = false } = {}) {
    const svg = root.querySelector('svg');
    const drop = root.querySelector('.drop');
    const spot = root.querySelector('.spot');
    const view = { x: MAP.w / 2, y: 6300, w: 0 };
    const pointers = new Map();
    let dragged = false;
    let tween = 0;
    const size = () => [svg.clientWidth || 1, svg.clientHeight || 1];
    const widest = () => { const [w, h] = size(); return Math.max(MAP.w * 0.92, (11800 * w) / h); };
    const apply = () => {
        const [w, h] = size();
        view.w = Math.min(widest(), Math.max(500, view.w || widest()));
        view.x = Math.min(MAP.w, Math.max(0, view.x));
        view.y = Math.min(MAP.h, Math.max(0, view.y));
        const height = (view.w * h) / w;
        svg.setAttribute('viewBox', `${view.x - view.w / 2} ${view.y - height / 2} ${view.w} ${height}`);
        svg.querySelectorAll('.pin').forEach((pin) => pin.setAttribute('transform', `translate(${pin.dataset.at}) scale(${view.w / w})`));
    };
    const fly = (x, y, w) => {
        cancelAnimationFrame(tween);
        const from = { ...view };
        const began = performance.now();
        const step = (now) => {
            const t = Math.min(1, (now - began) / 600);
            const e = 1 - (1 - t) ** 3;
            Object.assign(view, { x: from.x + (x - from.x) * e, y: from.y + (y - from.y) * e, w: from.w * (w / from.w) ** e });
            apply();
            if (t < 1) tween = requestAnimationFrame(step);
        };
        tween = requestAnimationFrame(step);
    };
    const point = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const zoom = (factor, c = view) => {
        cancelAnimationFrame(tween);
        const w = Math.min(widest(), Math.max(500, view.w * factor));
        const f = w / view.w;
        Object.assign(view, { x: c.x - (c.x - view.x) * f, y: c.y - (c.y - view.y) * f, w });
        apply();
    };
    const card = (title, text, name) => {
        spot.hidden = false;
        spot.innerHTML = `${icon(name)}<div><b>${esc(title)}</b><small>${esc(text)}</small></div>`;
    };
    const mark = (x, y) => { drop.dataset.at = at(x, y); drop.removeAttribute('hidden'); apply(); };
    const choose = (k, move) => {
        const [name, symbol, x, y, text] = PLACES[k];
        root.querySelectorAll('[data-k]').forEach((el) => el.classList.toggle('on', Number(el.dataset.k) === k));
        drop.setAttribute('hidden', '');
        card(name, `${text} Postal ${nearest(x, y)[0]}.`, symbol);
        if (move) fly(...at(x, y), 1600);
    };
    const find = (value, loud) => {
        const hit = window.POSTALS.find((c) => c[0] === value.trim());
        if (!hit) {
            if (loud) notify({ title: 'Postal', description: 'Takový postal na mapě není.', type: 'error' });
            return;
        }
        root.querySelectorAll('[data-k]').forEach((el) => el.classList.remove('on'));
        mark(hit[1], hit[2]);
        card(`Postal ${hit[0]}`, 'Zadej ho v tabletu nebo vysílačce a každý ví, kde jsi.', 'location-dot');
        fly(...at(hit[1], hit[2]), 1100);
    };
    root.querySelector('.postal').addEventListener('submit', (e) => { e.preventDefault(); find(e.target.querySelector('input').value, true); });
    root.querySelector('.postal input').addEventListener('input', (e) => { if (e.target.value.trim().length >= 4) find(e.target.value, false); });
    root.addEventListener('click', (e) => {
        const key = e.target.closest('[data-zoom]');
        if (key) return Number(key.dataset.zoom) ? zoom(Number(key.dataset.zoom)) : fly(MAP.w / 2, 6300, widest());
        const item = e.target.closest('[data-k]');
        if (item) return choose(Number(item.dataset.k), item.tagName === 'BUTTON');
        if (!e.target.closest('svg') || dragged) return;
        const c = point(e);
        const hit = nearest(c.x + MAP.x, MAP.y - c.y);
        root.querySelectorAll('[data-k]').forEach((el) => el.classList.remove('on'));
        mark(c.x + MAP.x, MAP.y - c.y);
        card(`Postal ${hit[0]}`, 'Nejbližší postal k místu, kam jsi klikl.', 'location-dot');
    });
    const hint = root.querySelector('.hint');
    hint.textContent = ctrlWheel ? 'Táhni myší, přibliž přes Ctrl + kolečko' : 'Táhni myší, přibliž kolečkem';
    svg.addEventListener('wheel', (e) => {
        if (ctrlWheel && !e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, point(e));
    }, { passive: false });
    svg.addEventListener('dblclick', (e) => zoom(0.6, point(e)));
    svg.addEventListener('pointerdown', (e) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pointers.size === 1) dragged = false; });
    svg.addEventListener('pointermove', (e) => {
        const last = pointers.get(e.pointerId);
        if (!last) return;
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        if (!dragged && Math.hypot(dx, dy) < 4 && pointers.size < 2) return;
        dragged = true;
        cancelAnimationFrame(tween);
        svg.setPointerCapture(e.pointerId);
        if (pointers.size === 2) {
            const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
            const before = Math.hypot(last.x - other.x, last.y - other.y);
            const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
            if (after) zoom(before / after, point({ clientX: (e.clientX + other.x) / 2, clientY: (e.clientY + other.y) / 2 }));
        } else {
            const unit = view.w / size()[0];
            view.x -= dx * unit;
            view.y -= dy * unit;
            apply();
        }
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    const up = (e) => pointers.delete(e.pointerId);
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    const observer = new ResizeObserver(apply);
    observer.observe(svg);
    apply();
    return () => { observer.disconnect(); cancelAnimationFrame(tween); };
}

const SHADER = `precision highp float;
uniform sampler2D t0, t1, t2, t3, t4, t5;
uniform vec2 size;
uniform float radius, lon, lat;
void main() {
    vec2 p = vec2(gl_FragCoord.x - size.x / 2.0, gl_FragCoord.y - size.y / 2.0) / radius;
    float r = dot(p, p);
    if (r > 1.0) { gl_FragColor = vec4(vec3(0.0, 0.53, 1.0) * max(0.0, 0.35 - (sqrt(r) - 1.0) * 6.0), 1.0); return; }
    float z = sqrt(1.0 - r);
    float y = p.y * cos(lat) + z * sin(lat);
    float z1 = -p.y * sin(lat) + z * cos(lat);
    float x = p.x * cos(lon) + z1 * sin(lon);
    float w = -p.x * sin(lon) + z1 * cos(lon);
    vec2 angle = vec2(atan(x, w), asin(clamp(y, -1.0, 1.0)));
    vec2 game = angle / 0.000130899694 + vec2(350.0, 1800.0);
    vec2 uv = vec2((game.x + 4140.0) / 9000.0, (8400.0 - game.y) / 13500.0);
    vec2 grid = abs(fract(degrees(angle) / 15.0 - 0.5) - 0.5) * 15.0;
    vec3 ocean = vec3(0.482, 0.663, 0.776);
    float line = 0.07 * (1.0 - smoothstep(0.0, 0.25, min(grid.x, grid.y)));
    vec3 color = ocean + line;
    if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
        vec2 cell = uv * vec2(2.0, 3.0);
        vec3 a = texture2D(t0, cell).rgb, b = texture2D(t1, cell - vec2(1.0, 0.0)).rgb;
        vec3 c = texture2D(t2, cell - vec2(0.0, 1.0)).rgb, d = texture2D(t3, cell - vec2(1.0, 1.0)).rgb;
        vec3 e = texture2D(t4, cell - vec2(0.0, 2.0)).rgb, f = texture2D(t5, cell - vec2(1.0, 2.0)).rgb;
        vec3 land = cell.y < 1.0 ? (cell.x < 1.0 ? a : b) : cell.y < 2.0 ? (cell.x < 1.0 ? c : d) : (cell.x < 1.0 ? e : f);
        color = land + line * (1.0 - smoothstep(0.02, 0.08, distance(land, ocean)));
    }
    gl_FragColor = vec4(color * (0.35 + 0.65 * z), 1.0);
}`;

function globe() {
    const root = $('globe');
    const canvas = root.querySelector('canvas');
    const gl = canvas.getContext('webgl2');
    const flat = () => { root.classList.add('flat'); return mountAtlas(root.querySelector('.atlas'), { ctrlWheel: true }); };
    if (!gl) return flat();
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, SHADER]].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return flat();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uniform = Object.fromEntries(['size', 'radius', 'lon', 'lat'].map((n) => [n, gl.getUniformLocation(program, n)]));
    let loaded = 0;
    const side = Math.min(innerWidth < 800 ? 1536 : 3072, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    const upload = () => TILES.forEach((tile, unit) => {
        const picture = new Image();
        picture.onload = () => {
            const square = document.createElement('canvas');
            square.width = square.height = side;
            square.getContext('2d').drawImage(picture, 0, 0, side, side);
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, square);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.uniform1i(gl.getUniformLocation(program, `t${unit}`), unit);
            loaded += 1;
        };
        picture.src = tile.src;
    });
    const near = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        upload();
    }, { rootMargin: '1200px' });
    near.observe(root);

    const K = 0.000130899694;
    const geo = (x, y) => ({ lon: (x - 350) * K, lat: (y - 1800) * K });
    const end = geo(150, -600);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const own = { lon: 0, lat: 0, zoom: 1 };
    let goal = null;
    let base = { lon: 0, lat: 0, radius: 1 };
    let cam = { ...base };
    let width = 1;
    let height = 1;
    let shown = 0;
    let frame = 0;
    let visible = false;
    let before = performance.now();

    const layer = root.querySelector('.pins');
    layer.innerHTML = `${PLACES.map(([n], k) => `<button type="button" class="gpin" data-k="${k}" aria-label="${n}"><i></i><span>${n}</span></button>`).join('')}<div class="gpin drop-pin" hidden><i></i><span></span></div>`;
    const pins = PLACES.map(([, , x, y], k) => ({ ...geo(x, y), el: layer.children[k] }));
    const drop = { el: layer.lastElementChild, lon: 0, lat: 0 };
    const spot = root.querySelector('.spot');

    const project = ({ lon, lat }) => {
        const x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon);
        const x1 = x * Math.cos(cam.lon) - z * Math.sin(cam.lon);
        const z1 = x * Math.sin(cam.lon) + z * Math.cos(cam.lon);
        return [width / 2 + x1 * cam.radius, height / 2 - (y * Math.cos(cam.lat) - z1 * Math.sin(cam.lat)) * cam.radius, y * Math.sin(cam.lat) + z1 * Math.cos(cam.lat)];
    };
    const unproject = (clientX, clientY) => {
        const box = canvas.getBoundingClientRect();
        const px = (clientX - box.left - width / 2) / cam.radius;
        const py = (height / 2 - (clientY - box.top)) / cam.radius;
        if (px * px + py * py > 1) return null;
        const z = Math.sqrt(1 - px * px - py * py);
        const y = py * Math.cos(cam.lat) + z * Math.sin(cam.lat);
        const z1 = -py * Math.sin(cam.lat) + z * Math.cos(cam.lat);
        const x = px * Math.cos(cam.lon) + z1 * Math.sin(cam.lon);
        const w = -px * Math.sin(cam.lon) + z1 * Math.cos(cam.lon);
        return { x: Math.atan2(x, w) / K + 350, y: Math.asin(Math.max(-1, Math.min(1, y))) / K + 1800 };
    };
    const zoomBy = (factor) => { goal = null; own.zoom = Math.min(7, Math.max(0.16, own.zoom * factor)); };
    const fly = (target, zoom) => { goal = { lon: target.lon - base.lon, lat: target.lat - base.lat, zoom }; };
    const card = (title, text, name) => {
        spot.hidden = false;
        spot.innerHTML = `${icon(name)}<div><b>${esc(title)}</b><small>${esc(text)}</small></div>`;
    };
    const select = (k) => root.querySelectorAll('[data-k]').forEach((el) => el.classList.toggle('on', Number(el.dataset.k) === k));
    const mark = (x, y, label) => {
        Object.assign(drop, geo(x, y));
        drop.el.querySelector('span').textContent = label;
        drop.el.hidden = false;
    };
    const choose = (k) => {
        const [name, symbol, x, y, text] = PLACES[k];
        drop.el.hidden = true;
        select(k);
        card(name, `${text} Postal ${nearest(x, y)[0]}.`, symbol);
        fly(pins[k], 2.6);
    };
    const find = (value, loud) => {
        const hit = window.POSTALS.find((c) => c[0] === value.trim());
        if (!hit) {
            if (loud) notify({ title: 'Postal', description: 'Takový postal na mapě není.', type: 'error' });
            return;
        }
        select(-1);
        mark(hit[1], hit[2], hit[0]);
        card(`Postal ${hit[0]}`, 'Zadej ho v tabletu nebo vysílačce a každý ví, kde jsi.', 'location-dot');
        fly(geo(hit[1], hit[2]), 3.6);
    };

    const view = root.querySelector('.globe-view');
    root.querySelector('.postal').addEventListener('submit', (e) => { e.preventDefault(); find(e.target.querySelector('input').value, true); });
    root.querySelector('.postal input').addEventListener('input', (e) => { if (e.target.value.trim().length >= 4) find(e.target.value, false); });
    view.addEventListener('click', (e) => {
        const key = e.target.closest('[data-zoom]');
        if (key) {
            if (Number(key.dataset.zoom)) return zoomBy(1 / Number(key.dataset.zoom));
            goal = { lon: 0, lat: 0, zoom: 1 };
            drop.el.hidden = true;
            spot.hidden = true;
            return select(-1);
        }
        const item = e.target.closest('[data-k]');
        if (item) choose(Number(item.dataset.k));
    });

    const pointers = new Map();
    let dragged = false;
    canvas.addEventListener('pointerdown', (e) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pointers.size === 1) dragged = false; });
    canvas.addEventListener('pointermove', (e) => {
        const last = pointers.get(e.pointerId);
        if (!last) return;
        const dx = e.clientX - last.x, dy = e.clientY - last.y;
        if (!dragged && Math.hypot(dx, dy) < 4 && pointers.size < 2) return;
        dragged = true;
        goal = null;
        canvas.setPointerCapture(e.pointerId);
        if (pointers.size === 2) {
            const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
            const old = Math.hypot(last.x - other.x, last.y - other.y);
            if (old) zoomBy(Math.hypot(e.clientX - other.x, e.clientY - other.y) / old);
        } else {
            own.lon -= dx / cam.radius;
            own.lat = Math.max(-1.4 - base.lat, Math.min(1.4 - base.lat, own.lat + dy / cam.radius));
        }
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    canvas.addEventListener('pointerup', (e) => {
        pointers.delete(e.pointerId);
        if (dragged) return;
        const at = unproject(e.clientX, e.clientY);
        if (!at) return;
        const hit = nearest(at.x, at.y);
        if (Math.hypot(hit[1] - at.x, hit[2] - at.y) > 700) return;
        select(-1);
        mark(at.x, at.y, hit[0]);
        card(`Postal ${hit[0]}`, 'Nejbližší postal k místu, kam jsi klikl.', 'location-dot');
    });
    canvas.addEventListener('pointercancel', (e) => pointers.delete(e.pointerId));
    canvas.addEventListener('wheel', (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        zoomBy(e.deltaY > 0 ? 1 / 1.2 : 1.2);
    }, { passive: false });
    canvas.addEventListener('dblclick', () => zoomBy(1.6));

    const draw = (time) => {
        const dt = Math.max(0, time - before);
        before = time;
        const total = root.offsetHeight - innerHeight;
        const target = Math.min(1, Math.max(0, -root.getBoundingClientRect().top / total));
        shown = still ? 1 : shown + (target - shown) * (1 - Math.exp(-dt / 130));
        const turn = Math.min(1, shown / 0.8);
        const t = turn * turn * (3 - 2 * turn);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const ratio = Math.min(2, devicePixelRatio || 1);
        const w = Math.round(width * ratio), h = Math.round(height * ratio);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
        base = {
            lon: end.lon + (1 - t) * 1.15 + (still ? 0 : Math.sin(time / 1800) * 0.12 * (1 - t)),
            lat: 0.25 * (1 - t) + end.lat * t,
            radius: Math.min(width, height) * 0.37 * (1 + t ** 1.6 * 3),
        };
        const ease = 1 - Math.exp(-dt / 180);
        if (goal) Object.keys(own).forEach((key) => { own[key] += (goal[key] - own[key]) * ease; });
        if (target < 0.3) { goal = null; own.lon *= 1 - ease; own.lat *= 1 - ease; own.zoom += (1 - own.zoom) * ease; }
        cam = { lon: base.lon + own.lon, lat: base.lat + own.lat, radius: base.radius * own.zoom };
        if (loaded === TILES.length) {
            gl.uniform2f(uniform.size, w, h);
            gl.uniform1f(uniform.radius, cam.radius * ratio);
            gl.uniform1f(uniform.lon, cam.lon);
            gl.uniform1f(uniform.lat, cam.lat);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        [...pins, drop].forEach((pin) => {
            const [x, y, z] = project(pin);
            const seenNow = z > 0.15 && x > 0 && y > 0 && x < width && y < height;
            pin.el.style.visibility = seenNow ? 'visible' : 'hidden';
            if (seenNow) pin.el.style.transform = `translate(${x}px, ${y}px)`;
        });
        root.classList.toggle('near', cam.radius > Math.min(width, height) * 1.1);
        root.style.setProperty('--start', Math.max(0, 1 - t * 3));
        root.classList.toggle('ready', shown > 0.6);
        frame = visible ? requestAnimationFrame(draw) : 0;
    };
    const seen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    seen.observe(root);
    return () => { near.disconnect(); seen.disconnect(); visible = false; cancelAnimationFrame(frame); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}

function notFound() {
    view.innerHTML = `<div class="page lost enter"><p class="code">404</p><h1>Vyjel jsi z mapy</h1><p class="muted">Tahle stránka ve městě neexistuje. Cloudy hledala všude, i pod gaučem.</p>
        <div class="actions center"><a class="btn primary big" href="./">${icon('house')}Zpět domů</a></div></div>`;
}

const ROUTES = {
    '': [home, 'home', 'San Andreas RP'],
    pravidla: [rules, 'pravidla', 'Pravidla'],
    zakony: [laws, 'zakony', 'Zákoník'],
};
function render() {
    const [root = '', sub] = location.pathname.slice(BASE.length).split('/');
    const known = !sub || (root === 'pravidla' && RULES.some((r) => r.id === sub)) || (root === 'zakony' && (sub === 'prava' || BOOK.some((c) => slug(c.code) === sub) || Object.values(INFO).some(([to]) => to === sub)));
    const [page, key, title] = (known && ROUTES[root]) || [notFound, '404', 'Stránka nenalezena'];
    cleanup();
    cleanup = () => {};
    page(sub);
    document.title = key === 'home' ? title : `${title} | ${SITE.name}`;
    document.querySelectorAll('.links a').forEach((a) => a.toggleAttribute('aria-current', false));
    document.querySelectorAll(`.links a[href="${root || './'}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
    if (lines !== LINES[key]) { lines = LINES[key]; bag = []; say(nextLine()); }
}
document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    if (a.origin !== location.origin || !a.pathname.startsWith(BASE)) return;
    e.preventDefault();
    if (a.pathname === location.pathname) return;
    history.pushState(null, '', a.pathname);
    scrollTo(0, 0);
    render();
    view.focus({ preventScroll: true });
});
const loader = $('loader');
let loaded = false;
let progress = 0;
let previous = performance.now();
const began = performance.now();
Promise.race([
    Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]),
    new Promise((r) => setTimeout(r, 3500)),
]).then(() => { loaded = true; });
function load(now) {
    if (!loader.isConnected) return;
    const target = loaded ? 100 : Math.min(90, (now - began) / 14);
    progress = Math.min(target, progress + (now - previous) * (loaded ? 0.16 : 0.09));
    previous = now;
    loader.style.setProperty('--p', progress / 100);
    $('loader-count').textContent = `${Math.round(progress)} %`;
    if (progress < 100) return requestAnimationFrame(load);
    setTimeout(() => {
        loader.classList.add('done');
        setTimeout(() => loader.remove(), 900);
    }, 250);
}
requestAnimationFrame(load);
setTimeout(() => { loader.classList.add('done'); setTimeout(() => loader.remove(), 900); }, 5000);
addEventListener('popstate', () => { menu(false); render(); });
lines = null;
render();
