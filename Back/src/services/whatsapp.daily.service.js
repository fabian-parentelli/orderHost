import { customerRepository, whatsappDailyRepository } from '../repositories/index.repositories.js';
import { initializeWhatsApp, sendWhatsAppMessage } from './whatsapp.setvice.js';
import { sendEmail } from './email.service.js';
import env from '../config/dotEnv.config.js';
import cron from 'node-cron';

const TIMEZONE = 'America/Argentina/Buenos_Aires';
const SITE_URL = 'https://lacolonial.cloud/';
const dayCodes = { Sun: 'su', Mon: 'mo', Tue: 'tu', Wed: 'we', Thu: 'th', Fri: 'fr', Sat: 'sa' };

const getTodayParts = () => {
    const now = new Date();
    const dateKey = new Intl.DateTimeFormat('en-CA', {
        timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(now);
    const weekday = new Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, weekday: 'short' }).format(now);
    return { dateKey, dayCode: dayCodes[weekday] };
};

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const notifyFailure = async (phase, error) => {
    if (!env.whatsappAlertEmail) return;
    await sendEmail({
        to: env.whatsappAlertEmail,
        subject: `Alerta WhatsApp: error en envío de ${phase}`,
        html: `<p>WhatsApp tuvo un error durante el envío de ${phase}.</p><p>${error.message || error}</p>`,
    });
};

const sendMorningMessages = async () => {
    const { dateKey, dayCode } = getTodayParts();
    const customers = await customerRepository.getForSaleDay(dayCode);
    let alertSent = false;

    for (let index = 0; index < customers.length; index += 1) {
        const customer = customers[index];
        const record = await whatsappDailyRepository.createOrGet({
            customerId: customer._id,
            customerName: customer.name,
            phone: customer.phone,
            area: customer.area,
            dateKey,
        });

        if (record.morningSentAt) continue;

        try {
            await sendWhatsAppMessage(customer.phone, `Hola ${customer.name}, te comparto el audio y el enlace de hoy: ${SITE_URL}`);
            await whatsappDailyRepository.update(record._id, { morningSentAt: new Date(), morningError: null });
        } catch (error) {
            await whatsappDailyRepository.update(record._id, { morningError: error.message });
            if (!alertSent) {
                await notifyFailure('la mañana', error);
                alertSent = true;
            }
        }

        if (index < customers.length - 1) await sleep(30_000);
    }
};

const sendAfternoonMessages = async () => {
    const { dateKey } = getTodayParts();
    const records = await whatsappDailyRepository.getByDate(dateKey);
    let alertSent = false;

    for (let index = 0; index < records.length; index += 1) {
        const record = records[index];
        if (record.responded || record.afternoonSentAt || !record.morningSentAt) continue;

        try {
            await sendWhatsAppMessage(record.phone, `Hola ${record.customerName}, precisas algo para mañana ?`, false);
            await whatsappDailyRepository.update(record._id, { afternoonSentAt: new Date(), afternoonError: null });
        } catch (error) {
            await whatsappDailyRepository.update(record._id, { afternoonError: error.message });
            if (!alertSent) {
                await notifyFailure('la tarde', error);
                alertSent = true;
            }
        }

        if (index < records.length - 1) await sleep(30_000);
    }
};

const getDailyWhatsApp = async area => {
    if (area && !['1', '2', '3', '4', '5', '6', '7', '8'].includes(area)) {
        throw new Error('La zona debe ser un número del 1 al 8.');
    }
    const { dateKey } = getTodayParts();
    return whatsappDailyRepository.getByDate(dateKey, area);
};

const setWhatsAppResponse = async (id, responded) => whatsappDailyRepository.update(id, {
    responded: Boolean(responded),
    respondedAt: responded ? new Date() : null,
});

cron.schedule('0 10 * * *', () => sendMorningMessages().catch(error => notifyFailure('la mañana', error)), { timezone: TIMEZONE });
cron.schedule('0 18 * * *', () => sendAfternoonMessages().catch(error => notifyFailure('la tarde', error)), { timezone: TIMEZONE });

initializeWhatsApp().catch(error => console.error('No se pudo iniciar WhatsApp:', error.message));

export { getDailyWhatsApp, setWhatsAppResponse, sendMorningMessages, sendAfternoonMessages };
