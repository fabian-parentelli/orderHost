import * as service from '../services/whatsapp.daily.service.js';

const getDailyWhatsApp = async (req, res) => res.sendSuccess({ status: 'success', result: await service.getDailyWhatsApp(req.query.area) });

const setWhatsAppResponse = async (req, res) => {
    const result = await service.setWhatsAppResponse(req.params.id, req.body.responded);
    return res.sendSuccess({ status: 'success', result });
};

export { getDailyWhatsApp, setWhatsAppResponse };
