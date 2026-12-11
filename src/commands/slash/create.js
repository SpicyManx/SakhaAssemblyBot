const Discord = require("discord.js");
const fs = require('fs');
const partiesPath = './SakhaInfo/parties.json'
const infoPath = './SakhaInfo/information.json'
const Permissions = Discord.PermissionFlagsBits.Administrator;

module.exports = {
    cooldown: 5,
    data: new Discord.SlashCommandBuilder()
        .setName("create")
        .setDescription("Create a something in particular")
        .setContexts(Discord.InteractionContextType.Guild)
        .addSubcommand((subcommand) =>
            subcommand
                .setName('party')
                .setDescription('create a party')
                .addStringOption((option) => 
                    option
                .setName("name")
                .setDescription("Set party name")
                .setMaxLength(50)
                )
        )
        .setDefaultMemberPermissions(Permissions),
    async execute(client, interaction) {
         if(!interaction.member.permissions.has(Permissions)){
            await interaction.reply({ content: "You aren't an administrator. Contact one.", flags: Discord.MessageFlags.Ephemeral});
            return;
        }
        const SakhaInfo = JSON.parse(fs.readFileSync(infoPath, 'utf8'));

        if(interaction.member.permissions.has(Discord.PermissionsBitField.Flags.KickMembers)){
            console.log("check")
        }
        if(interaction.member.roles.cache.has(SakhaInfo.roles.citizen)){
            console.log("has role")
        }
        await interaction.reply({ content: "Worked", flags: Discord.MessageFlags.Ephemeral});
    },
};
