const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const fs = require('fs');

const archivo = './data/asistencias.json';
const archivoLogs = './data/logs.json';

function cargarDatos() {

    if (!fs.existsSync(archivo)) {
        fs.writeFileSync(archivo, '{}');
    }

    return JSON.parse(
        fs.readFileSync(
            archivo,
            'utf8'
        )
    );
}

function guardarDatos(datos) {

    fs.writeFileSync(
        archivo,
        JSON.stringify(
            datos,
            null,
            4
        )
    );
}

function guardarLog(log) {

    if (!fs.existsSync(archivoLogs)) {
        fs.writeFileSync(
            archivoLogs,
            '[]'
        );
    }

    const logs = JSON.parse(
        fs.readFileSync(
            archivoLogs,
            'utf8'
        )
    );

    logs.push(log);

    fs.writeFileSync(
        archivoLogs,
        JSON.stringify(
            logs,
            null,
            4
        )
    );
}

module.exports = {

    data: new SlashCommandBuilder()
        .setName('asistencia')
        .setDescription(
            'Sistema de asistencias CTA MOSHI MOSHI'
        )

        .addSubcommand(sub =>
            sub
                .setName('agregar')
                .setDescription(
                    'Agregar asistencia'
                )
                .addUserOption(opt =>
                    opt
                        .setName('jugador')
                        .setDescription(
                            'Jugador'
                        )
                        .setRequired(true)
                )
                .addStringOption(opt =>
                    opt
                        .setName('fecha')
                        .setDescription(
                            'AAAA-MM-DD'
                        )
                        .setRequired(true)
                )
        )

        .addSubcommand(sub =>
            sub
                .setName('ranking')
                .setDescription(
                    'Ver ranking'
                )
        )

        .addSubcommand(sub =>
            sub
                .setName('historial')
                .setDescription(
                    'Ver historial'
                )
                .addUserOption(opt =>
                    opt
                        .setName('jugador')
                        .setDescription(
                            'Jugador'
                        )
                        .setRequired(true)
                )
        )

        .addSubcommand(sub =>
            sub
                .setName('info')
                .setDescription(
                    'Ver total'
                )
                .addUserOption(opt =>
                    opt
                        .setName('jugador')
                        .setDescription(
                            'Jugador'
                        )
                        .setRequired(true)
                )
        )

        .addSubcommand(sub =>
            sub
                .setName('eliminar')
                .setDescription(
                    'Eliminar asistencia'
                )
                .addUserOption(opt =>
                    opt
                        .setName('jugador')
                        .setDescription(
                            'Jugador'
                        )
                        .setRequired(true)
                )
                .addStringOption(opt =>
    opt
        .setName('fecha')
        .setDescription('AAAA-MM-DD')
        .setRequired(true)
)
.addIntegerOption(opt =>
    opt
        .setName('numero')
        .setDescription('Número dentro del día')
        .setRequired(true)
)
        ),    async execute(interaction) {

        const sub =
            interaction.options.getSubcommand();

        const esAdmin =
            interaction.member.permissions.has(
                PermissionFlagsBits.Administrator
            );

        const tieneGM =
            interaction.member.roles.cache.some(
                role =>
                    role.name === 'GM'
            );

        const autorizado =
            esAdmin || tieneGM;

        const datos =
            cargarDatos();

        // AGREGAR

        if (sub === 'agregar') {

            if (!autorizado) {
                return interaction.reply({
                    content:
                        '❌ Solo GM o Administradores.',
                    ephemeral: true
                });
            }

            const jugador =
                interaction.options.getUser(
                    'jugador'
                );

            const fecha =
                interaction.options.getString(
                    'fecha'
                );

            if (!datos[jugador.id]) {

                datos[jugador.id] = {
                    nombre:
                        jugador.username,
                    asistencias: []
                };

            }

            const ahora =
                new Date();

            const hora =
                ahora.toLocaleTimeString(
                    'es-ES',
                    {
                        hour12: false
                    }
                );

            datos[jugador.id]
                .asistencias.push({
                    fecha,
                    hora,
                    agregadoPor:
                        interaction.user.username,
                    agregadoPorId:
                        interaction.user.id
                });

            guardarLog({
                accion:
                    'AGREGAR',
                jugador:
                    jugador.username,
                jugadorId:
                    jugador.id,
                fecha,
                hora,
                realizadoPor:
                    interaction.user.username,
                realizadoPorId:
                    interaction.user.id
            });

            guardarDatos(datos);

            return interaction.reply(
                `✅ Asistencia agregada a ${jugador.username}`
            );
        }

        // RANKING

        if (sub === 'ranking') {

            const ranking =
                Object.values(datos)
                    .sort(
                        (a, b) =>
                            b.asistencias.length -
                            a.asistencias.length
                    );

            let texto = '';

            ranking.forEach(
                (
                    jugador,
                    index
                ) => {

                    texto +=
                        `#${index + 1} • ${jugador.nombre} - ${jugador.asistencias.length} asistencias\n`;

                }
            );

            if (!texto)
                texto =
                    'No hay datos.';

            const embed =
                new EmbedBuilder()
                    .setTitle(
                        '🏆 Ranking'
                    )
                    .setDescription(
                        texto
                    );

            return interaction.reply({
                embeds: [embed]
            });
        }        // HISTORIAL

        if (sub === 'historial') {

            const jugador =
                interaction.options.getUser(
                    'jugador'
                );

            if (!datos[jugador.id]) {

                return interaction.reply(
                    'No tiene asistencias.'
                );

            }

            let historial = '';

            datos[jugador.id]
                .asistencias.forEach(
                    (
                        a,
                        index
                    ) => {

                        historial +=
    `#${index + 1} | 📅 ${a.fecha} | 🕒 ${a.hora || 'Sin hora'} | 👤 ${a.agregadoPor || 'Desconocido'}\n`;

                    }
                );

            const embed =
                new EmbedBuilder()
                    .setTitle(
                        `📜 HISTORIAL NUEVO ${jugador.username}`
                    )
                    .setDescription(
                        historial
                    );

            return interaction.reply({
                embeds: [embed]
            });
        }

        // INFO

        if (sub === 'info') {

            const jugador =
                interaction.options.getUser(
                    'jugador'
                );

            if (!datos[jugador.id]) {

                return interaction.reply(
                    'No tiene asistencias.'
                );

            }

            const total =
                datos[jugador.id]
                    .asistencias.length;

            const embed =
                new EmbedBuilder()
                    .setTitle(
                        `📊 ${jugador.username}`
                    )
                    .addFields({
                        name:
                            'Total de asistencias',
                        value:
                            total.toString(),
                        inline: true
                    });

            return interaction.reply({
                embeds: [embed]
            });
        }

        // ELIMINAR

        // ELIMINAR

if (sub === 'eliminar') {

    if (!autorizado) {
        return interaction.reply({
            content: '❌ Solo GM o Administradores.',
            ephemeral: true
        });
    }

    const jugador = interaction.options.getUser('jugador');
    const fecha = interaction.options.getString('fecha');
    const numero = interaction.options.getInteger('numero');

    if (!datos[jugador.id]) {
        return interaction.reply('No tiene asistencias.');
    }

    // 🔥 filtrar SOLO asistencias de esa fecha
    const asistenciasDelDia = datos[jugador.id].asistencias
        .map((a, i) => ({ ...a, globalIndex: i }))
        .filter(a => a.fecha === fecha);

    if (asistenciasDelDia.length === 0) {
        return interaction.reply('❌ No hay asistencias en esa fecha.');
    }

    const indiceLocal = numero - 1;

    if (indiceLocal < 0 || indiceLocal >= asistenciasDelDia.length) {
        return interaction.reply('❌ Número inválido dentro de esa fecha.');
    }

    const indexReal = asistenciasDelDia[indiceLocal].globalIndex;

    const asistenciaEliminada =
        datos[jugador.id].asistencias[indexReal];

    datos[jugador.id].asistencias.splice(indexReal, 1);

    guardarLog({
        accion: 'ELIMINAR',
        jugador: jugador.username,
        jugadorId: jugador.id,
        fecha: asistenciaEliminada.fecha,
        hora: new Date().toLocaleTimeString('es-ES', { hour12: false }),
        realizadoPor: interaction.user.username,
        realizadoPorId: interaction.user.id
    });

    guardarDatos(datos);

    return interaction.reply(
        `✅ Se eliminó la asistencia #${numero} del ${fecha} de ${jugador.username}`
    );
}
    }
};