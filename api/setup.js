const { Telegraf } = require('telegraf');

module.exports = async (req, res) => {
    try {
        const bot = new Telegraf(process.env.BOT_TOKEN);
        // Vercel inyecta el host en los headers. Construimos la URL dinámica.
        const url = `https://${req.headers.host}/api/bot`;
        
        // Configuramos a Telegram para que envíe los mensajes a nuestra URL
        await bot.telegram.setWebhook(url);
        
        res.status(200).send(`¡Listo! El webhook se ha configurado correctamente a: ${url} ✅. Telegram ahora enviará los mensajes aquí.`);
    } catch (error) {
        res.status(500).send(`Error configurando el webhook: ${error.message}`);
    }
};
