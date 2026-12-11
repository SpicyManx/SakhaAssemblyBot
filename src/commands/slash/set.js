const Discord = require("discord.js");
const fs = require('fs');
const infoPath = './SakhaInfo/information.json'
const Permissions = Discord.PermissionFlagsBits.Administrator;

module.exports = {
    cooldown: 5,
    data: new Discord.SlashCommandBuilder()
    .setName("set")
    .setDescription("Change the respective thing")
    .setContexts(Discord.InteractionContextType.Guild)
    .addSubcommand((subcommand) =>
		subcommand
			.setName('channel')
			.setDescription('Set the channels you want certain events to happen on')
            .addStringOption((option) =>
                option
                .setName('type')
                .setDescription('Select the channel type')
                .setRequired(true)
                .addChoices(
                    { name: 'Elections', value: 'elections' },
                    { name: 'Motions', value: 'motions' },
                ),
            )
            .addChannelOption((option) => 
                option
                .setName('channel')
                .setDescription('select the channel to set it to')
                .setRequired(true)
                .addChannelTypes(Discord.ChannelType.GuildText)
            )
	)
    .addSubcommand((subcommand) =>
		subcommand
			.setName('voterole')
			.setDescription('Set which role can have the right the vote')
            .addRoleOption((option) => 
                option
                .setName('role')
                .setDescription('Select the role to apply it to')
                .setRequired(true)
            )
	)
    
    .setDefaultMemberPermissions(Permissions),
    async execute(client, interaction) {
        if(!interaction.member.permissions.has(Permissions)){
            await interaction.reply({ content: "You aren't an administrator. Contact one.", flags: Discord.MessageFlags.Ephemeral});
            return;
        }

        const opt = interaction.options.getSubcommand()
        const SakhaInfo = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
        if(opt == "channel"){
            const id = interaction.options.getChannel("channel").id;
            const type = interaction.options.getString("type");

            SakhaInfo.channels[type] = id;
            
            fs.writeFileSync(infoPath, JSON.stringify(SakhaInfo));
            await interaction.reply({ content: "The "+type+" has been updated successfully", flags: Discord.MessageFlags.Ephemeral});
        } else if (opt == "voterole"){
            SakhaInfo.roles.citizen = interaction.options.getRole("role").id;

            fs.writeFileSync(infoPath, JSON.stringify(SakhaInfo));
            await interaction.reply({ content: "The Citizen has been updated successfully", flags: Discord.MessageFlags.Ephemeral});
        }

    },
};
