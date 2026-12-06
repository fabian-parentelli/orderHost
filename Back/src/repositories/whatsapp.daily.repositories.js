import { whatsappDailyManager } from '../dao/manager/index.manager.js';

export default class WhatsAppDailyRepository {

    getByDate = async (dateKey, area) => whatsappDailyManager.getByDate(dateKey, area);

    createOrGet = async data => whatsappDailyManager.createOrGet(data);

    update = async (id, data) => whatsappDailyManager.update(id, data);
}
