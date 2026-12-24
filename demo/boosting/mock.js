window.GetParentResourceName = () => 'demo';
document.head.insertAdjacentHTML('beforeend', '<style>html,body{margin:0;background:transparent}#boosting-app{width:100vw!important;height:100vh!important}</style>');
(() => {
    const classes = [['D', '#9ca3af', 1], ['C', '#00CC66', 3], ['B', '#0088ff', 5], ['A', '#7700ff', 7], ['S', '#ffdd00', 9]];
    const tool = (item, label) => ({ item, label, count: 1, have: true });
    const pick = tool('lockpick', 'Paklíč');
    const screw = tool('screwdriverset', 'Sada šroubováků');
    const offer = (id, cls, label, payout, xp, tools) => {
        const [, color, minLevel] = classes.find((c) => c[0] === cls);
        return { id, class: cls, color, label, classLabel: `Class ${cls}`, payout, xp, share: payout, tools, minLevel, minPolice: 0, policeOk: true, hasTools: true };
    };
    const state = {
        player: { id: 7, name: 'Návštěvník', level: 4, xp: 1900, levelXp: 1500, nextXp: 2500, completed: 12, failed: 2, earned: 38500, avatar: '' },
        crew: { size: 1, maxSize: 4, isLeader: true, locked: false, members: [{ id: 7, name: 'Návštěvník', level: 4, you: true, leader: true }] },
        contracts: [offer(1, 'D', 'Emperor', 1900, 70, [pick]), offer(2, 'C', 'Sentinel', 3800, 170, [pick, screw]), offer(3, 'C', 'Kuruma', 4200, 190, [pick, screw]), offer(4, 'B', 'Elegy', 6500, 280, [pick, screw])],
        stageIcons: { breakin: 'fa-unlock', hotwire: 'fa-bolt', tracker: 'fa-satellite-dish' },
        invites: [],
        refreshIn: 1800,
        active: null,
    };
    const sync = () => {
        state.contracts.forEach((c) => { c.locked = c.minLevel > state.player.level; });
        state.classes = classes.map(([id, color, minLevel]) => ({ id, color, minLevel, label: `Class ${id}`, unlocked: state.player.level >= minLevel }));
    };
    const send = (action) => { sync(); window.postMessage({ action, data: state }, '*'); };
    let current = null;
    const handlers = {
        accept({ id }) {
            current = state.contracts.find((c) => c.id === id);
            state.contracts = state.contracts.filter((c) => c.id !== id);
            const stages = current.tools.length > 1 ? ['breakin', 'hotwire'] : ['breakin'];
            state.active = { class: current.class, color: current.color, label: current.label, plate: '42ECL777', remaining: 2700, stages, stageIndex: 1, delivery: false };
        },
        locate() {
            const a = state.active;
            if (!a) return;
            if (a.delivery) {
                state.player.earned += current.payout;
                state.player.xp += current.xp;
                state.player.completed += 1;
                if (state.player.xp >= state.player.nextXp) Object.assign(state.player, { level: 5, levelXp: 2500, nextXp: 4000 });
                state.active = null;
            } else if (a.stageIndex < a.stages.length) a.stageIndex += 1;
            else a.delivery = true;
        },
        cancel() { state.contracts.push(current); state.player.failed += 1; state.active = null; },
        saveProfile({ username }) {
            state.player.name = state.crew.members[0].name = username.trim() || state.player.name;
        },
    };
    window.fetch = async (url, options) => {
        const name = url.split('/').pop();
        if (handlers[name]) {
            handlers[name](JSON.parse(options.body));
            send('update');
        }
        if (name === 'close') setTimeout(() => send('open'), 600);
        return { json: async () => ({ success: true, players: [] }) };
    };
    const realFetch = XMLHttpRequest;
    window.startDemo = () => {
        const request = new realFetch();
        request.open('GET', 'cs.json');
        request.onload = () => {
            state.locales = { ...JSON.parse(request.responseText), ui_locate: 'Demo: další krok' };
            send('open');
        };
        request.send();
    };
})();
