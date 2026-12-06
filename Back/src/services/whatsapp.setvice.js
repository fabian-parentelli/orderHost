import pkg from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import path from 'node:path';
import fs from 'node:fs';
import env from '../config/dotEnv.config.js';

const { Client, LocalAuth, MessageMedia } = pkg;

const client = new Client({
    authStrategy: new LocalAuth({ dataPath: env.whatsappSessionPath }),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
});

let isReady = false;
let initializationPromise = null;
let audioMediaPromise = null;

client.on('qr', qr => {
    console.log('Escaneá este código QR con el WhatsApp del número emisor:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    isReady = true;
    console.log('WhatsApp listo.');
});

client.on('auth_failure', message => {
    isReady = false;
    console.error('Falló la autenticación de WhatsApp:', message);
});

client.on('disconnected', reason => {
    isReady = false;
    initializationPromise = null;
    console.warn('WhatsApp se desconectó:', reason);
});

const getReadyClient = async () => {
    if (isReady) return client;
    if (initializationPromise) return initializationPromise;

    initializationPromise = new Promise((resolve, reject) => {
        const handleReady = () => {
            client.off('auth_failure', handleAuthFailure);
            resolve(client);
        };
        const handleAuthFailure = message => {
            client.off('ready', handleReady);
            reject(new Error(`No se pudo autenticar WhatsApp: ${message}`));
        };

        client.once('ready', handleReady);
        client.once('auth_failure', handleAuthFailure);
        client.initialize().catch(reject);
    }).catch(error => {
        initializationPromise = null;
        throw error;
    });

    return initializationPromise;
};

const normalizeWhatsAppNumber = phone => {
    const digits = String(phone ?? '').replace(/\D/g, '');

    if (!digits) throw new Error('El número de WhatsApp es obligatorio');
    if (digits.startsWith('00')) return digits.slice(2);
    if (digits.length === 8) return `54911${digits}`;
    if (digits.startsWith('011') && digits.length === 11) return `54911${digits.slice(3)}`;
    if (digits.startsWith('11') && digits.length === 10) return `549${digits}`;
    if (!digits.startsWith('54')) {
        throw new Error('El número debe estar en formato internacional, por ejemplo 5491159437955');
    }
    if (digits.length < 12) {
        throw new Error('El número argentino está incompleto; hace falta código de área y celular');
    }

    return digits;
};

const getAudioMedia = async () => {
    if (!env.whatsappAudioPath && !env.whatsappAudioUrl) return null;
    if (audioMediaPromise) return audioMediaPromise;

    audioMediaPromise = env.whatsappAudioPath
        ? Promise.resolve(MessageMedia.fromFilePath(path.resolve(env.whatsappAudioPath)))
        : MessageMedia.fromUrl(env.whatsappAudioUrl);

    return audioMediaPromise.catch(error => {
        audioMediaPromise = null;
        throw error;
    });
};

const sendWhatsAppMessage = async (phone, message, includeAudio = true) => {
    if (!message || !String(message).trim()) throw new Error('El mensaje es obligatorio');

    const whatsapp = await getReadyClient();
    const phoneDigits = normalizeWhatsAppNumber(phone);
    const numberId = await whatsapp.getNumberId(phoneDigits);

    if (!numberId) throw new Error(`El número ${phoneDigits} no tiene una cuenta de WhatsApp válida`);

    const chatId = numberId._serialized;
    const sentMessage = await whatsapp.sendMessage(chatId, String(message));
    let sentAudio = null;

    if (includeAudio && env.whatsappAudioPath && !fs.existsSync(path.resolve(env.whatsappAudioPath))) {
        throw new Error(`No existe el audio: ${path.resolve(env.whatsappAudioPath)}`);
    }

    const audio = includeAudio ? await getAudioMedia() : null;
    if (audio) {
        sentAudio = await whatsapp.sendMessage(chatId, audio, { sendAudioAsVoice: true });
    }

    return {
        messageId: sentMessage.id._serialized,
        audioId: sentAudio?.id?._serialized || null,
        phone: phoneDigits,
    };
};

const initializeWhatsApp = () => getReadyClient();

export { sendWhatsAppMessage, normalizeWhatsAppNumber, initializeWhatsApp };
