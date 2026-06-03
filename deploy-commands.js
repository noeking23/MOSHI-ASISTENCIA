const { REST, Routes } = require('discord.js');
const fs = require('fs');

console.log("🚀 Iniciando deploy de comandos...");

// 📌 Cargar config.json
const config = require('./config.json');

// 📦 Leer todos los comandos desde /commands
const commands = [];
const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);

    if (!command.data) {
        console.log(`⚠️ Saltado (sin data): ${file}`);
        continue;
    }

    commands.push(command.data.toJSON());
    console.log(`📦 Cargado: ${file}`);
}

// 🔐 Conexión a Discord (TOKEN desde config.json)
const rest = new REST({ version: '10' }).setToken(config.token);

// 🚀 Deploy
(async () => {
    try {
        console.log("🔄 Registrando comandos en Discord...");

        await rest.put(
            Routes.applicationGuildCommands(
                config.clientId,
                config.guildId
            ),
            { body: commands }
        );

        console.log("✅ Comandos registrados correctamente");
        console.log(`📊 Total de comandos: ${commands.length}`);

    } catch (error) {
        console.error("❌ Error al registrar comandos:", error);
    }
})();