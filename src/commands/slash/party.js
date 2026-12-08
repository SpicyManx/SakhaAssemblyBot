const Discord = require("discord.js");

module.exports = {
    cooldown: 5,
    data: new Discord.SlashCommandBuilder()
        .setName("party")
        .setDescription("Manage your party as the party leader")
        .setContexts(Discord.InteractionContextType.Guild)
        .addSubcommand((subcommand) =>
            subcommand
                .setName('set')
                .setDescription('Sets an option')
        )
        .addSubcommand((subcommand) =>
            subcommand
                .setName('end')
                .setDescription('End elections and get the results')
                
        )
        .setDefaultMemberPermissions(Discord.PermissionFlagsBits.Administrator),
    async execute(client, interaction) {
        await interaction.reply({ content: "Pong!"});
    },
};
