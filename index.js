const { Client, GatewayIntentBits, PermissionsBitField, ChannelType } = require('discord.js');
const config = require('./config.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  if (message.content === '!setup-respect') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('هذا الأمر متاح للإدارة فقط.');
    }

    const statusMsg = await message.reply('جاري إعداد رتب وأقسام سيرفر RESPECT...');

    try {
      const guild = message.guild;

      let adminRole = guild.roles.cache.find((r) => r.name === config.roles.admin);
      if (!adminRole) {
        adminRole = await guild.roles.create({
          name: config.roles.admin,
          permissions: [PermissionsBitField.Flags.Administrator],
          reason: 'RESPECT setup bot'
        });
      }

      let memberRole = guild.roles.cache.find((r) => r.name === config.roles.member);
      if (!memberRole) {
        memberRole = await guild.roles.create({
          name: config.roles.member,
          reason: 'RESPECT setup bot'
        });
      }

      let generalCategory = guild.channels.cache.find(
        (c) => c.type === ChannelType.GuildCategory && c.name === config.general.category
      );
      if (!generalCategory) {
        generalCategory = await guild.channels.create({
          name: config.general.category,
          type: ChannelType.GuildCategory
        });
      }

      let generalChat = guild.channels.cache.find(
        (c) => c.type === ChannelType.GuildText && c.name === config.general.chatChannel
      );
      if (!generalChat) {
        generalChat = await guild.channels.create({
          name: config.general.chatChannel,
          type: ChannelType.GuildText,
          parent: generalCategory.id,
          permissionOverwrites: [
            {
              id: guild.id,
              allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages]
            }
          ]
        });
      }

      let mgmtCategory = guild.channels.cache.find(
        (c) => c.type === ChannelType.GuildCategory && c.name === config.management.category
      );
      if (!mgmtCategory) {
        mgmtCategory = await guild.channels.create({
          name: config.management.category,
          type: ChannelType.GuildCategory,
          permissionOverwrites: [
            {
              id: guild.id,
              deny: [PermissionsBitField.Flags.ViewChannel]
            },
            {
              id: adminRole.id,
              allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages]
            }
          ]
        });
      }

      for (const channelName of config.management.channels) {
        const exists = guild.channels.cache.find(
          (c) => c.type === ChannelType.GuildText && c.name === channelName
        );
        if (!exists) {
          await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: mgmtCategory.id,
            permissionOverwrites: [
              {
                id: guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel]
              },
              {
                id: adminRole.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages]
              }
            ]
          });
        }
      }

      await statusMsg.edit('تم إعداد رتب وأقسام سيرفر RESPECT بنجاح!');
    } catch (err) {
      console.error(err);
      await statusMsg.edit('حدث خطأ أثناء الإعداد، تأكد من صلاحيات البوت وترتيب رتبته.');
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
