require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');
const { OpenAI } = require('openai');

// Configuración de DeepSeek
const openai = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: process.env.DEEPSEEK_API_KEY
});

// Asegúrate de poner el token de tu bot en el archivo .env
const bot = new Telegraf(process.env.BOT_TOKEN);

bot.start((ctx) => {
    ctx.reply(
        '¡Hola! Soy el asistente oficial de Sam Dev. 👋\n¿En qué te puedo ayudar hoy?',
        Markup.keyboard([
            ['🚀 Servicios', '💵 Cotizar proyecto'],
            ['📅 Agendar reunión', '📞 Contacto']
        ]).resize()
    );
});

bot.hears('🚀 Servicios', (ctx) => {
    ctx.reply(
        'Ofrecemos:\n- Desarrollo web\n- Landing pages\n- Next.js\n- WordPress\n- Dashboards\n- Integraciones Stripe\n- SEO\n- Hosting\n\n¿Te interesa alguno en particular?'
    );
});

bot.hears('💵 Cotizar proyecto', (ctx) => {
    ctx.reply('Para darte una cotización exacta necesito más detalles, pero los proyectos web suelen iniciar en $300 USD. ¿Qué tienes en mente?');
});

bot.hears('📅 Agendar reunión', (ctx) => {
    ctx.reply('¡Claro! Por favor contáctanos directamente para agendar un espacio: https://sam-dev-ten.vercel.app/');
});

bot.hears('📞 Contacto', (ctx) => {
    ctx.reply('Puedes contactarnos y ver nuestro portafolio aquí: https://sam-dev-ten.vercel.app/');
});

bot.on('text', async (ctx) => {
    const text = ctx.message.text.toLowerCase();
    
    // Saludos amigables
    if (text.match(/^(hola|buenas|que tal|qué tal|buenos dias|buenas tardes|buenas noches)/)) {
        return ctx.reply('¡Hola, qué gusto saludarte! 👋 Soy el asistente de Sam Dev. ¿En qué te puedo ayudar hoy?');
    }

    // Agradecimientos
    if (text.includes('gracias') || text.includes('perfecto') || text.includes('excelente') || text.match(/^ok/)) {
        return ctx.reply('¡Con muchísimo gusto! 😊 Si necesitas algo más, aquí ando.');
    }
    
    // Regla: Si preguntan precio -> dar cotización estimada
    if (text.includes('precio') || text.includes('costo') || text.includes('cuanto') || text.includes('cotiza') || text.includes('tarifas')) {
        return ctx.reply('¡Te cuento! Para darte un precio exacto me gustaría conocer bien tu idea, pero para que te des una idea, nuestros proyectos web arrancan en unos $300 USD. ¿Te late si agendamos una llamada rápida y lo platicamos?');
    }
    
    // Regla: Si no es ninguna de las anteriores -> usar DeepSeek para responder
    try {
        ctx.sendChatAction('typing'); // Muestra que el bot está escribiendo
        
        const response = await openai.chat.completions.create({
            model: 'deepseek-chat',
            messages: [
                {
                    role: 'system',
                    content: `Eres el asistente virtual oficial de Sam Dev. 
Tus servicios incluyen: Desarrollo web, Landing pages, Next.js, WordPress, Dashboards, Integraciones Stripe, SEO y Hosting.
Tus reglas son: Da respuestas muy cortas (1-2 párrafos máximo), usa lenguaje natural, humano y súper amigable (usa emojis).
Tu objetivo: Vender los servicios y dar soporte básico.
Si te piden precios, diles que los proyectos inician en $300 USD aprox.
Si no sabes la respuesta o te piden agendar una reunión, diles amablemente que se pongan en contacto a través de la web oficial: https://sam-dev-ten.vercel.app/`
                },
                { role: 'user', content: ctx.message.text }
            ]
        });

        const aiMessage = response.choices[0].message.content;
        ctx.reply(aiMessage);
    } catch (error) {
        console.error('Error con DeepSeek:', error);
        ctx.reply('¡Uy! Tuve un pequeño problema técnico procesando eso 😅. ¿Me ayudas contactando a Sam en la web? Él te responde rapidísimo: https://sam-dev-ten.vercel.app/');
    }
});

bot.launch();

console.log('¡Bot de Sam Dev iniciado correctamente!');

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
