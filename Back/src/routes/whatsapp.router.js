import Router from './routes.js';
import * as controller from '../controllers/whatsapp.controller.js';
import { passportEnum } from '../config/enums.config.js';

export default class WhatsAppRouter extends Router {
    init() {
        this.get('/daily', ['ADMIN', 'MASTER'], passportEnum.JWT, controller.getDailyWhatsApp);
        this.put('/daily/:id/response', ['ADMIN', 'MASTER'], passportEnum.JWT, controller.setWhatsAppResponse);
    }
}
