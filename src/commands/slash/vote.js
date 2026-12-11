const Discord = require("discord.js");
const fs = require('fs');
const infoPath = './SakhaInfo/information.json'
const partiesPath = './SakhaInfo/parties.json'

module.exports = {
    cooldown: 5,
    data: new Discord.SlashCommandBuilder()
    .setName("vote")
    .setDescription("vote in current elections")
    .setContexts(Discord.InteractionContextType.Guild)
    .addStringOption( (option) => 
        option
            .setName('party')
            .setDescription('select the party you wish to vote')
            .setRequired(true)
            .setAutocomplete(true)
    ),
    async execute(client, interaction) {
        const SakhaInfo = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
        if(!interaction.member.roles.cache.has(SakhaInfo.roles.citizen)){
            await interaction.reply({ content:"You cannot vote as non-citizen", flags: Discord.MessageFlags.Ephemeral});
            return;
        }

        if(!SakhaInfo.voting.on){
            await interaction.reply({ content: "Currently no general election is taking place.", flags: Discord.MessageFlags.Ephemeral});
            return;
        }

        if(Date.now() > SakhaInfo.voting.enddate){
            await interaction.reply({ content: "The time for voting has expired, wait for elections results.", flags: Discord.MessageFlags.Ephemeral});
            return;
        }

        if(SakhaInfo.voting.list.includes(interaction.user.id)) {
            await interaction.reply({ content: "You already voted this term.", flags: Discord.MessageFlags.Ephemeral});
            return;
        }

        const parsedParties = JSON.parse(fs.readFileSync(partiesPath, 'utf8'));
        let index = -1;
        for(let i=0; i < parsedParties.list.length && index == -1; i++){    
            if(parsedParties.list[i].name==interaction.options.getString("party")) index = i;
        }

        if(index == -1) {
            await interaction.reply({ content: "Error, invalid party.", flags: Discord.MessageFlags.Ephemeral});
            return;
        }

        parsedParties.list[index].votes++;
        parsedParties.total++;
        
        
        SakhaInfo.voting.list.push(interaction.user.id)
        fs.writeFileSync(partiesPath, JSON.stringify(parsedParties));
        fs.writeFileSync(infoPath, JSON.stringify(SakhaInfo));
        await interaction.reply({ content: "You voted for "+interaction.options.getString("party"), flags: Discord.MessageFlags.Ephemeral});
    },
    async autocomplete(interaction) {
        const SakhaInfo = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
        if(!interaction.member.roles.cache.has(SakhaInfo.roles.citizen)){
            
            await interaction.respond([{ name: "You cannot vote as non-citizen", value: "No party" }]);
            return;
        }

		const focusedValue = interaction.options.getFocused();
        const choices = [];
        const parsedParties = JSON.parse(fs.readFileSync(partiesPath, 'utf8'));
        for(let i=0; i < parsedParties.list.length; i++){
            choices.push(parsedParties.list[i].name);
        }
		const filtered = choices.filter((choice) => choice.startsWith(focusedValue));
		await interaction.respond(filtered.map((choice) => ({ name: choice, value: choice })));
	},
    
}