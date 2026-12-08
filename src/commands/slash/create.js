const Discord = require("discord.js");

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
        .setDefaultMemberPermissions(Discord.PermissionFlagsBits.Administrator),
    async execute(client, interaction) {
        await interaction.reply({ content: "Pong!"});
    },
};
