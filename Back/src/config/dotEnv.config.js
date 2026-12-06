import { loadEnvFile } from "process";

loadEnvFile();

export default {
    port: process.env.PORT,
    frontUrl: process.env.FRONT_URL,
    BackUrl: process.env.BACK_URL,
    mongoDB: process.env.MONGODB,
    environment: process.env.ENVIRONMENT,
    privateKeyPassport: process.env.PRIVATEKEYPASSPORT,
    userNodemailer: process.env.USERNODEMAILER,
    passNodemailer: process.env.PASSNODEMAILER,
    jwtPrivateKey: process.env.JWTPRIVATEKEY,
    jwtPrivateRefresh: process.env.PRIVATEKEYREFRESH,

    // WhatsApp Web
    whatsappSessionPath: process.env.WHATSAPP_SESSION_PATH || './.wwebjs_auth',
    whatsappAudioPath: process.env.WHATSAPP_AUDIO_PATH,
    whatsappAudioUrl: process.env.WHATSAPP_AUDIO_URL,
    whatsappAlertEmail: process.env.WHATSAPP_ALERT_EMAIL,

    // Cloudinary
    cloudName: process.env.CLOUDNAME,
    apiKey: process.env.APIKEY,
    apiSecret: process.env.APISECRET,
};
