const Discord = require("discord.js");
const fs = require('fs');
const partiesPath = './SakhaInfo/parties.json'
const infoPath = './SakhaInfo/information.json'
const electionLengthDays = 2;
const Permissions = Discord.PermissionFlagsBits.Administrator;

module.exports = {
    cooldown: 5,
    data: new Discord.SlashCommandBuilder()
    .setName("election")
    .setDescription("Begin or end elections")
    .setContexts(Discord.InteractionContextType.Guild)
    .addSubcommand((subcommand) =>
		subcommand
			.setName('start')
			.setDescription('Start elections')
	)
    .addSubcommand((subcommand) =>
		subcommand
			.setName('end')
			.setDescription('End elections and get the results')
	)
    .setDefaultMemberPermissions(Permissions),
    async execute(client, interaction) {
        if(!interaction.member.permissions.has(Permissions)){
            await interaction.reply({ content: "You aren't an administrator. Contact one.", flags: Discord.MessageFlags.Ephemeral});
            return;
        }
        
        const SakhaInfo = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
        const parties = JSON.parse(fs.readFileSync(partiesPath, 'utf8'));


        const file = new Discord.AttachmentBuilder('./SakhaInfo/botphoto.png');
        const Embed = new Discord.EmbedBuilder()
        .setFooter({ text: "Sakha Assembly Official bot", iconURL: 'attachment://botphoto.png' });


        

        if(interaction.options.getSubcommand() == "start"){
            let string = "## Parties avaiable to vote in the election:"
            if(SakhaInfo.voting.on) {
                await interaction.reply({ content: "The election has already started. End them to start a new one.", flags: Discord.MessageFlags.Ephemeral});
                return;
            }

            parties.total = 0;
            for(let i=0; i < parties.list.length; i++){
                let party = parties.list[i];
                
                party.votes = 0;
                string += "\n"+party.name+"\n- "+party.leader+"\n- "+party.president
            }


            SakhaInfo.voting.on=true
            SakhaInfo.voting.enddate=Date.now()+86400000*electionLengthDays

            string += "\n### Voting ends in <t:"+Math.round(SakhaInfo.voting.enddate/1000)+":R>"

            Embed.setAuthor({ name: interaction.user.globalName + " has started the election", iconURL: interaction.member.displayAvatarURL()}) 
            .setDescription(string)
            .setColor(0x008000)
        } else {
            if(!SakhaInfo.voting.on){
                await interaction.reply({ content: "There's currently no election taking place.", flags: Discord.MessageFlags.Ephemeral});
                return;
            } 
            if(Date.now() < SakhaInfo.voting.enddate) {
                await interaction.reply({ content: "The election is still taking place", flags: Discord.MessageFlags.Ephemeral});
                return;
            }
            
            let winner = null;
            let string = '## Results of the election:\nTotal votes: '+parties.total+"\n"
            let percent = null;
            let undecided = false;
            let party;
            let totalpercent = 0;
            


            for(let i=0; i < parties.list.length; i++){
                party = parties.list[i];

                if(parties.total < party.votes){
                    await interaction.reply({ content: "Fatal error, total votes is less than a party, impossibility.", flags: Discord.MessageFlags.Ephemeral});
                    return;
                }

                if(!(parties.total == 0)){
                    percent = (party.votes/parties.total)*100;
                    totalpercent += percent;
                } else {
                    percent = 0;
                }

                if(percent >= 50){
                    if(winner == null){
                        winner = party.name;
                    } else {
                        undecided = true;
                        winner = winner+" and "+party.name;
                    }
                } 
                
                
                string += party.name+": "+percent.toFixed(2)+"%\n"+"- "+party.leader+"\n- "+party.president+"\n"
            }

            if(parties.total != 0 && totalpercent < 99){
                await interaction.reply({ content: "Fatal error, total percent is less than 100%, impossibility.", flags: Discord.MessageFlags.Ephemeral});
                return;
            }
            
            if(winner == null){
                string += "### **No party has been elected**"
            } else if (undecided) {
                string += "### The <@&1496934127683895346> has to choose between **"+winner+"** in order for them to be elected."
            } else {
                string += "### **"+winner+"** has been elected!"
            }

            Embed.setAuthor({ name: interaction.user.globalName + " has ended the election", iconURL: interaction.member.displayAvatarURL()})
            .setDescription(string)
            .setColor(0xff0000)
            SakhaInfo.voting.on=false
            SakhaInfo.voting.list=[]
        }








        fs.writeFileSync(partiesPath, JSON.stringify(parties));
        fs.writeFileSync(infoPath, JSON.stringify(SakhaInfo));
        
        await interaction.reply({ content: "Action completed with sucess", flags: Discord.MessageFlags.Ephemeral});
        const channel = await client.channels.fetch(SakhaInfo.channels.elections);
        channel.send({ content: Discord.userMention(interaction.user.id), embeds: [Embed], files: [file]});
    },
};
