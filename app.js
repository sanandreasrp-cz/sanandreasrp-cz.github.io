const { SITE, RULES, CHARGES } = window;
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (n) => `<i class="fa-solid fa-${n}" aria-hidden="true"></i>`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const plain = (v) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const view = $('view');
const BASE = new URL(document.baseURI).pathname;

let toastTimer;
function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2800);
}
function openDiscord() {
    if (!SITE.discord) return toast('Odkaz na Discord zatím není nastavený.');
    window.open(SITE.discord, '_blank', 'noopener');
}
function connect() {
    if (!SITE.connect) return toast('Adresa serveru bude brzy. Sleduj Discord.');
    const command = `connect ${SITE.connect}`;
    const fail = () => toast(`Napiš do konzole F8: ${command}`);
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(command).then(() => toast('Zkopírováno. Vlož do konzole F8.'), fail);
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
    home: ['Ahoj, já jsem Cloudy! Klikni na mě, mám toho na srdci hodně.', 'Níž si můžeš nechat vymyslet postavu.', 'Jsem mrak. Na otázky ohledně počasí neodpovídám, je to osobní.', 'Tip: jméno měj stejné na Discordu, Steamu i FiveM.', 'Restart za 10 minut? Schovej paklíč, je peacetime.', 'Viděla jsem tě běžet a skákat. Nedělej to. BunnyHop je zakázaný.'],
    pravidla: ['Přečti si to. Já vím, je toho hodně. Já to četla dvakrát a to nemám ruce.', 'Fear RP: když na tebe míří zbraň, nejsi John Wick.', 'Výkupné je maximálně 10 000 $. I kdyby tvůj rukojmí byl fakt super.', '„Vidím hráče a střílím“ není RP důvod. Ani když má ošklivou bundu.', 'Gang může mít nejvýš 20 lidí. Babička se nepočítá, pokud nestřílí.'],
    zakony: ['Listuj v klidu. Vědět, co zákon říká, je levnější než to zjistit.', 'Policii řekni pravé jméno. Falešné je další paragraf.', 'Pás si zapni. Stojí to méně než pokuta a o hodně méně než nemocnice.', 'Já nic neviděla. Ale forenzní laboratoř ano.', 'Úplatek je taky trestný čin. I když nabízíš koblihy.'],
};
const cloudy = $('cloudy');
let lines = LINES.home;
let line = 0;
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
    line = (line + 1) % lines.length;
    say(lines[line]);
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
        <section class="page"><h2>Kým budeš?</h2><p class="muted">Vyber si, co chceš, a zbytek nech na náhodě.</p>
        <div class="split maker"><div class="card"><div id="choices"></div><button type="button" class="btn primary big" id="roll">${icon('dice')}Vytvořit postavu</button></div>
        <div class="card who" id="who" aria-live="polite"><p class="muted">Tady se objeví tvoje postava.</p></div></div>
        <div class="doors">${[['zakony', 'scale-balanced', 'Zákoník', 'Co který zákon říká a jaká máš práva.'], ['pravidla', 'book', 'Pravidla', 'Všechno na jednom místě i s hledáním.']].map(([to, i, t, d], n) => `<a class="door stagger" style="--i:${n}" href="${to}"><h2>${t}</h2><p>${d}</p>${icon(i)}</a>`).join('')}</div></section>`;
    view.insertAdjacentHTML('beforeend', '<section class="page team" id="team"><h2>Náš tým</h2><p class="muted">Klikni na kartu pro otočení, nebo za ni zatáhni.</p><div class="rail" id="rail"></div></section>');
    generator();
    const unteam = team();
    const unmount = mountTablet();
    $('play').addEventListener('click', connect);
    $('join').addEventListener('click', openDiscord);
    const ungallery = gallery();
    const slides = [...view.querySelectorAll('.slide')];
    let n = 0;
    slides[0]?.classList.add('on');
    const timer = setInterval(() => { slides[n].classList.remove('on'); n = (n + 1) % slides.length; slides[n].classList.add('on'); }, 7000);
    cleanup = () => { clearInterval(timer); unmount(); ungallery(); unteam(); };
}

const fold = (title, inner, i, extra = '') => `<article class="fold stagger" style="--i:${Math.min(i, 14)}"${extra}><button type="button" aria-expanded="false"><span class="head">${title}</span>${icon('plus')}</button><div class="body"><div><div class="inner">${inner}</div></div></div></article>`;
function toggleFold(e) {
    const button = e.target.closest('.fold > button');
    if (button) button.setAttribute('aria-expanded', button.parentElement.classList.toggle('open'));
}

function rules(id) {
    const current = RULES.find((r) => r.id === id) || RULES[0];
    view.innerHTML = `<div class="page enter">${head('Pravidla', 'Platí pořád a pro všechny. Stížnosti řeš přes ticket na Discordu.')}
        <div class="chips">${RULES.map((r) => `<a href="pravidla/${r.id}"${r === current ? ' aria-current="page"' : ''}>${r.label}</a>`).join('')}</div>
        <label class="search">${icon('magnifying-glass')}<input id="q" type="search" placeholder="Hledat ve všech pravidlech (třeba vesta, KOS, rukojmí)" aria-label="Hledat v pravidlech"></label>
        <div class="list" id="list"></div></div>`;
    const draw = () => {
        const q = plain($('q').value.trim());
        const found = q ? RULES.flatMap((r) => r.sections.map((s) => ({ ...s, from: r.label }))).filter((s) => plain(`${s.t} ${s.body.map((b) => b[1]).join(' ')}`).includes(q)) : current.sections;
        $('list').innerHTML = found.map((s, i) => fold(`${esc(s.t)}${s.from ? `<span class="tags"><span>${s.from}</span></span>` : ''}`, s.body.map(([k, t]) => `<div class="${k}">${esc(t)}</div>`).join(''), i)).join('') || '<p class="muted">Nic jsem nenašla. Zkus jiné slovo.</p>';
    };
    $('q').addEventListener('input', draw);
    $('list').addEventListener('click', toggleFold);
    draw();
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
    const chapter = Object.keys(INFO).find((name) => INFO[name][0] === id);
    const row = (c, i) => `<a class="law-row stagger" style="--i:${Math.min(i, 12)}" href="zakony/${slug(c.code)}"><span><b>${esc(c.name)}</b><small>${esc(c.code)}</small></span>${icon('chevron-right')}</a>`;
    const back = (to, label) => `<a class="back" href="${to}">${icon('arrow-left')}${label}</a>`;

    if (law) {
        const list = BOOK.filter((c) => c.chapter === law.chapter);
        const at = list.indexOf(law);
        const step = (c, label, css) => (c ? `<a class="btn ${css}" href="zakony/${slug(c.code)}">${label}</a>` : '<span></span>');
        view.innerHTML = `<div class="page reader enter">${back(`zakony/${INFO[law.chapter][0]}`, law.chapter)}
            <header><p class="muted">${esc(law.code)} · ${law.type}</p><h1>${esc(law.name)}</h1></header>
            <section class="says"><h3>Co zákon říká</h3><p>${esc(law.says)}</p></section>
            <section class="plain"><h3>Vysvětlení</h3><p>${esc(law.more)}</p></section>
            <div class="turn">${step(list[at - 1], `${icon('arrow-left')}Předchozí`, '')}${step(list[at + 1], `Další${icon('arrow-right')}`, 'primary')}</div></div>`;
    } else if (chapter) {
        view.innerHTML = `<div class="page reader enter">${back('zakony', 'Všechny oblasti')}${head(chapter, 'Vyber zákon.')}
            <div class="law-list">${BOOK.filter((c) => c.chapter === chapter).map(row).join('')}</div></div>`;
    } else if (id === 'prava') {
        view.innerHTML = `<div class="page reader enter">${back('zakony', 'Všechny oblasti')}${head('Tvoje práva', 'Tohle smíš vždycky.')}
            <div class="rights">${RIGHTS.map(([t, d]) => `<section><h3>${t}</h3><p>${d}</p></section>`).join('')}</div>
            <p class="muted note">Zákoník vychází z kalifornského práva a je zjednodušený pro hru. Pravidla serveru mají přednost.</p></div>`;
    } else {
        view.innerHTML = `<div class="page reader enter">${head('Zákoník', 'Hledej, nebo si vyber oblast.')}
            <label class="search big">${icon('magnifying-glass')}<input id="q" type="search" placeholder="Třeba krádež, zbraň nebo rychlost" aria-label="Hledat zákon"></label>
            <div id="found"></div></div>`;
        const draw = () => {
            const q = plain($('q').value.trim());
            if (q) {
                const found = BOOK.filter((c) => plain(`${c.code} ${c.name} ${c.says} ${c.more}`).includes(q));
                $('found').innerHTML = `<div class="law-list">${found.map(row).join('')}</div>${found.length ? '' : '<p class="muted">Takový zákon tu není. To neznamená, že je to povolené.</p>'}`;
                return;
            }
            $('found').innerHTML = `<a class="law-row rights-link" href="zakony/prava"><span><b>Tvoje práva</b><small>Co smíš při zásahu policie</small></span>${icon('chevron-right')}</a>
                <div class="areas">${Object.entries(INFO).map(([name, [to, i]], n) => `<a class="area stagger" style="--i:${n}" href="zakony/${to}">${icon(i)}<b>${name}</b><small>${BOOK.filter((c) => c.chapter === name).length} zákonů</small></a>`).join('')}</div>`;
        };
        $('q').addEventListener('input', draw);
        draw();
    }
}

const ROLES = {
    Policie: { jobs: ['Kadet u LSPD', 'Zástupce šerifa v BCSO', 'Detektiv na zkoušku'], goals: ['Vyřešit případ, který všichni vzdali', 'Dostat se k motorkové jednotce', 'Vyčistit svůj blok od dealerů'] },
    Záchranka: { jobs: ['Řidič sanitky', 'Sestřička z noční', 'Medik ze záchranky'], goals: ['Mít vlastní ordinaci v Sandy Shores', 'Nikoho už neztratit na cestě', 'Stát se primářem'] },
    Podsvětí: { jobs: ['Zloděj aut na volné noze', 'Pěstitel bez papírů', 'Řidič pro cizí loupeže'], goals: ['Poslední velká rána a pak klid', 'Ovládnout jednu čtvrť', 'Splatit dluh dřív, než si pro něj přijdou'] },
    Podnikání: { jobs: ['Majitel zapadlé dílny', 'Prodej ojetin', 'Provoz malého baru'], goals: ['Síť poboček po celém státě', 'Koupit dům ve Vinewood Hills', 'Porazit konkurenci přes ulici'] },
    'Klidný život': { jobs: ['Rybaření v Paleto Bay', 'Taxikaření po městě', 'Lov v horách'], goals: ['Vlastní chata u Alamo Sea', 'Vyhrát golfový turnaj', 'Poznat každého ve městě jménem'] },
};
const CHOICES = {
    Postava: ['Muž', 'Žena'],
    Cesta: Object.keys(ROLES),
    Povaha: ['Pohoda', 'Drsňák', 'Chaos'],
};
const NAMES = { Muž: ['Mike Novak', 'Lucky Ramirez', 'Frank Dvorsky', 'Tommy Kral'], Žena: ['Tereza Vance', 'Nikol Hayes', 'Jess Moreno', 'Sandra Ortega'] };
const TRAITS = {
    Pohoda: ['Každému nabízí žvýkačku', 'Nikdy nespěchá, ani na majáky', 'Všechno řeší u kafe'],
    Drsňák: ['Sluneční brýle i o půlnoci', 'Mluví v krátkých větách', 'Jizva a tři různé historky o ní'],
    Chaos: ['Mluví se svým autem', 'Panický strach z holubů', 'Plán B nikdy neexistuje'],
};
const PASTS = ['Útěk z Liberty City před dluhy', 'Dětství na farmě u Sandy Shores', 'Rok na lodi a nikdo neví proč', 'Vyhrané a zase prohrané malé jmění', 'Hledání ztraceného sourozence', 'Kapela, která se rozpadla ve zlém'];

function generator() {
    const chosen = { Postava: 'Muž', Cesta: 'Policie', Povaha: 'Pohoda' };
    $('choices').innerHTML = Object.entries(CHOICES).map(([key, values]) => `<fieldset><legend>${key}</legend><div class="chips">${values.map((v) => `<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${chosen[key] === v}">${v}</button>`).join('')}</div></fieldset>`).join('');
    const roll = () => {
        const role = ROLES[chosen.Cesta];
        const facts = { Jméno: pick(NAMES[chosen.Postava]), Práce: pick(role.jobs), Minulost: pick(PASTS), Zvláštnost: pick(TRAITS[chosen.Povaha]), Sen: pick(role.goals) };
        $('who').innerHTML = Object.entries(facts).map(([k, v], i) => `<div class="fact stagger" style="--i:${i * 2}"><small>${k}</small>${v}</div>`).join('');
        face('wink', 700);
    };
    $('choices').addEventListener('click', (e) => {
        const b = e.target.closest('[data-k]');
        if (!b) return;
        chosen[b.dataset.k] = b.dataset.v;
        $('choices').querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach((x) => x.setAttribute('aria-pressed', x === b));
    });
    $('roll').addEventListener('click', roll);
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
    fetch('team.json', { signal: off.signal, cache: 'no-cache' }).then((r) => r.json()).then(({ members }) => {
        if (!members?.length) throw new Error('empty');
        rail.innerHTML = members.map((m, i) => `<div class="lanyard" style="--tone:${/^#[0-9a-f]{6}$/i.test(m.color) ? m.color : '#ffffff'};--i:${i % 8}">
            <i class="cord"></i><i class="clip"></i>
            <button type="button" class="badge" aria-pressed="false"><span class="front"><img src="${esc(m.avatar)}" alt="" draggable="false"><b>${esc(m.name)}</b><small>${esc(m.role)}</small></span>
            <span class="backside"><b>${esc(m.name)}</b><small>@${esc(m.username)}</small><small>${esc(m.role)}</small>${m.joined ? `<small>Na serveru od ${DAY.format(new Date(m.joined))}</small>` : ''}</span></button></div>`).join('');
        rail.querySelectorAll('.lanyard').forEach(hang);
    }).catch((e) => {
        if (e.name !== 'AbortError') rail.innerHTML = '<p class="muted">Tým se tu brzy objeví.</p>';
    });
    return () => off.abort();
}
function hang(item) {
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
    const drop = () => { start = null; item.classList.remove('pulling'); item.style.removeProperty('--pull'); };
    badge.addEventListener('pointerup', drop);
    badge.addEventListener('pointercancel', drop);
    badge.addEventListener('click', () => {
        if (!moved) badge.setAttribute('aria-pressed', item.classList.toggle('flipped'));
        moved = false;
    });
}

const ROUTES = {
    '': [home, 'home', 'San Andreas RP'],
    pravidla: [rules, 'pravidla', 'Pravidla'],
    zakony: [laws, 'zakony', 'Zákoník'],
};
function render() {
    const [root = '', sub] = location.pathname.slice(BASE.length).split('/');
    const [page, key, title] = ROUTES[root] || ROUTES[''];
    cleanup();
    cleanup = () => {};
    page(sub);
    document.title = key === 'home' ? title : `${title} | ${SITE.name}`;
    document.querySelectorAll('.links a').forEach((a) => a.toggleAttribute('aria-current', false));
    document.querySelectorAll(`.links a[href="${root}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
    if (lines !== LINES[key]) { lines = LINES[key]; line = 0; say(lines[0]); }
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
addEventListener('popstate', () => { menu(false); render(); });
lines = null;
render();
