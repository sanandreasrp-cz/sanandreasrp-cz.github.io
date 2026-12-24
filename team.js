const fs = require('fs'), path = require('path');
const API = 'https://discord.com/api/v10';
const SECRET = path.join(__dirname, '..', 'team.secret.json');
let cache = { at: 0, members: [] };

async function get(url, token) {
    const res = await fetch(API + url, { headers: token ? { Authorization: `Bot ${token}` } : {}, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Discord ${res.status} for ${url.split('?')[0]}`);
    return res.json();
}

const avatar = (guild, m) => {
    if (m.avatar) return `https://cdn.discordapp.com/guilds/${guild}/users/${m.user.id}/avatars/${m.avatar}.png?size=256`;
    if (m.user.avatar) return `https://cdn.discordapp.com/avatars/${m.user.id}/${m.user.avatar}.png?size=256`;
    return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(m.user.id) >> 22n) % 6n)}.png`;
};

async function load() {
    const local = fs.existsSync(SECRET) ? JSON.parse(fs.readFileSync(SECRET, 'utf8')) : {};
    const token = process.env.DISCORD_TOKEN || local.token;
    const invite = process.env.DISCORD_INVITE || local.invite;
    const guildId = process.env.DISCORD_GUILD || local.guildId;
    const roles = process.env.DISCORD_ROLES ? process.env.DISCORD_ROLES.split(',').map((r) => r.trim()) : local.roles || [];
    if (!token) return [];
    const guild = guildId || (await get(`/invites/${invite}`)).guild.id;
    const all = await get(`/guilds/${guild}/roles`, token);
    const shown = all
        .filter((r) => (roles.length ? roles.includes(r.id) || roles.includes(r.name) : r.hoist && !r.managed))
        .sort((a, b) => b.position - a.position);
    const members = [];
    let after = '0';
    for (let page = 0; page < 20; page += 1) {
        const batch = await get(`/guilds/${guild}/members?limit=1000&after=${after}`, token);
        members.push(...batch);
        if (batch.length < 1000) break;
        after = batch[batch.length - 1].user.id;
    }
    return members
        .filter((m) => !m.user.bot)
        .map((m) => ({ m, role: shown.find((r) => m.roles.includes(r.id)) }))
        .filter((x) => x.role)
        .sort((a, b) => b.role.position - a.role.position)
        .slice(0, 60)
        .map(({ m, role }) => ({
            name: m.nick || m.user.global_name || m.user.username,
            username: m.user.username,
            avatar: avatar(guild, m),
            role: role.name,
            color: role.color ? `#${role.color.toString(16).padStart(6, '0')}` : '#ffffff',
            joined: m.joined_at,
        }));
}

if (require.main === module) {
    load().then((members) => {
        fs.writeFileSync(path.join(__dirname, 'team.json'), JSON.stringify({ members }));
        console.log(`[team] ${members.length} members`);
    }).catch((error) => {
        console.error(`[team] ${error.message}`);
        process.exit(1);
    });
}

module.exports = async () => {
    if (Date.now() - cache.at < 300000) return cache.members;
    cache.at = Date.now();
    try {
        cache.members = await load();
    } catch (error) {
        if (error.code !== 'ENOENT') console.log(`[team] ${error.message}`);
    }
    return cache.members;
};
