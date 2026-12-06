import { whatsappDailyModel } from '../models/whatsapp.daily.model.js';

export default class WhatsAppDaily {

    getByDate = async (dateKey, area) => whatsappDailyModel.find({ dateKey, ...(area ? { area } : {}) }).sort({ customerName: 1 }).lean();

    createOrGet = async (data) => whatsappDailyModel.findOneAndUpdate(
        { customerId: data.customerId, dateKey: data.dateKey },
        { $setOnInsert: data },
        { upsert: true, new: true, setDefaultsOnInsert: true, lean: true },
    );

    update = async (id, data) => whatsappDailyModel.findByIdAndUpdate(id, data, { new: true, lean: true });
}
