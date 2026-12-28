const { Client, GatewayIntentBits, EmbedBuilder, SlashCommandBuilder, REST, Routes, ActivityType } = require('discord.js');
const express = require('express');
const fs = require('fs');

const app = express();
app.get('/', (req, res) => res.send('LOYAL Bot is Alive!'));
app.listen(process.env.PORT || 3000, () => console.log('Keep-alive server running'));

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

const TOKEN = process.env.TOKEN;
const DATA_FILE = './welcome.json';
const GIF_URL = 'https://discordapp.com&';

function getWelcomeData() {
    if (!fs.existsSync(DATA_FILE)) return {};
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveWelcomeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function createWelcomeEmbed(member) {
    return new EmbedBuilder()
        .setColor('#8B0000')
        .setAuthor({ 
            name: member.guild.name, 
            iconURL: member.guild.iconURL({ dynamic: true }) || undefined 
        })
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .setTitle('⚜️ بەخێربێیت بۆ ماڵ و خێزانی LOYAL')
        .setDescription(
            `سڵاو و بەخێربێیت ${member} 🤍\n` +
            `خۆشحاڵین کە ئێستا تۆش بوویتە بەشێک لە خێزان و ستافە دڵسۆزەکەمان.\n` +
            `لێرە هەموومان یەک دڵ و یەک ماڵین، هیوادارین کاتێکی پڕ لە خۆشی و یادگاری جوان پێکەوە بەسەربەرین 👑✨`
        )
        .setImage(GIF_URL)
        .setFooter({ 
            text: `Members: ${member.guild.memberCount} • By Malo`, 
            iconURL: member.guild.iconURL({ dynamic: true }) || undefined 
        });
}

client.once('ready', async () => {
    console.log(`Logged in as ${client.user.tag}`);
    
    client.user.setPresence({
        activities: [{ name: 'By Malo', type: ActivityType.Custom }],
        status: 'online'
    });

    const commands = [
        new SlashCommandBuilder()
            .setName('setwelcome')
            .setDescription('دیاریکردنی چەناڵی بەخێرهاتن'),
        new SlashCommandBuilder()
            .setName('testwelcome')
            .setDescription('تاقیکردنەوەی نامەی بەخێرهاتن')
    ].map(cmd => cmd.toJSON());

    const rest = new REST({ version: '10' }).setToken(TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Commands registered!');
    } catch (error) {
        console.error(error);
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'setwelcome') {
        const data = getWelcomeData();
        data[interaction.guildId] = interaction.channelId;
        saveWelcomeData(data);
        await interaction.reply({ content: 'چەناڵی بەخێرهاتن بە سەرکەوتوویی دیاریکرا 🤍', ephemeral: true });
    }

    if (interaction.commandName === 'testwelcome') {
        const data = getWelcomeData();
        const channelId = data[interaction.guildId];
        if (!channelId) {
            return interaction.reply({ content: 'سەرەتا /setwelcome بەکاربهێنە!', ephemeral: true });
        }
        const channel = interaction.guild.channels.cache.get(channelId);
        if (channel) {
            const embed = createWelcomeEmbed(interaction.member);
            await channel.send({ embeds: [embed] });
            await interaction.reply({ content: 'تاقیکردنەوەکە بە سەرکەوتوویی نێردرا 🤍', ephemeral: true });
        }
    }
});

client.on('guildMemberAdd', async member => {
    const data = getWelcomeData();
    const channelId = data[member.guild.id];
    if (!channelId) return;

    const channel = member.guild.channels.cache.get(channelId);
    if (channel) {
        const embed = createWelcomeEmbed(member);
        await channel.send({ embeds: [embed] });
    }
});

client.login(TOKEN);
