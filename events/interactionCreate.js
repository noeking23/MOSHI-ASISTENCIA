module.exports = {
    name: 'interactionCreate',

    async execute(interaction, client) {

        if (!interaction.isChatInputCommand()) return;

        const command =
            client.commands.get(
                interaction.commandName
            );

        if (!command) return;

        try {

            await command.execute(
                interaction
            );

        } catch (error) {

            console.error(
                'Error ejecutando comando:',
                error
            );

            try {

                if (
                    interaction.replied ||
                    interaction.deferred
                ) {

                    await interaction.followUp({
                        content:
                            '❌ Ocurrió un error al ejecutar este comando.',
                        ephemeral: true
                    });

                } else {

                    await interaction.reply({
                        content:
                            '❌ Ocurrió un error al ejecutar este comando.',
                        ephemeral: true
                    });

                }

            } catch (err) {

                console.error(
                    'Error enviando mensaje de error:',
                    err
                );

            }
        }
    }
};