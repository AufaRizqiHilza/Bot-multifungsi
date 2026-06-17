const fs = require("fs");
const {
  Client,
  Collection,
  GatewayIntentBits,
  EmbedBuilder,
} = require("discord.js");

require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

/*
| Load Commands
*/

const commandFiles = fs
  .readdirSync("./commands")
  .filter((file) => file.endsWith(".js"));

for (const file of commandFiles) {
  const command = require(`./commands/${file}`);

  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);

    console.log(`✅ Loaded Command: ${command.data.name}`);
  }
}

/*
| Ready Event
*/

client.once("ready", () => {
  console.log("================================");
  console.log(`🤖 Logged in as ${client.user.tag}`);
  console.log(`📡 Connected to Discord`);
  console.log("================================");
});

/*
| Interaction Create
*/

client.on("interactionCreate", async (interaction) => {
  try {
    /*
        | Buttons
        */

    if (interaction.isButton()) {
      if (interaction.customId === "view_roles") {
        const roles = interaction.guild.roles.cache
          .filter((role) => role.name !== "@everyone")
          .sort((a, b) => b.position - a.position)
          .map((role) => role.name);

        const embed = new EmbedBuilder()
          .setColor("#f4b400")
          .setTitle(`🎭 Server Roles (${roles.length})`)
          .setDescription(
            "```" +
              (roles.join("\n") || "Tidak ada role.").slice(0, 3500) +
              "```",
          )
          .setFooter({
            text: interaction.guild.name,
          });

        await interaction.reply({
          embeds: [embed],
          flags: 64,
        });

        return;
      }

      return;
    }

    /*
        | Slash Commands
        */

    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) return;

    await command.execute(interaction);
  } catch (error) {
    console.error("Interaction Error:", error);

    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: "❌ Terjadi kesalahan saat menjalankan command.",
          flags: 64,
        });
      } else {
        await interaction.reply({
          content: "❌ Terjadi kesalahan saat menjalankan command.",
          flags: 64,
        });
      }
    } catch (err) {
      console.error("Failed sending error message:", err);
    }
  }
});

/*
| Login
*/

client.login(process.env.TOKEN);
