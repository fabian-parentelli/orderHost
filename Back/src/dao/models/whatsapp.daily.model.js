import mongoose from 'mongoose';

const whatsappDailySchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'customers', required: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    area: { type: String },
    dateKey: { type: String, required: true },
    morningSentAt: { type: Date },
    morningError: { type: String },
    responded: { type: Boolean, default: false },
    respondedAt: { type: Date },
    afternoonSentAt: { type: Date },
    afternoonError: { type: String },
    createdAt: { type: Date, default: Date.now, expires: 7 * 24 * 60 * 60 },
});

whatsappDailySchema.index({ customerId: 1, dateKey: 1 }, { unique: true });
whatsappDailySchema.index({ dateKey: 1 });

export const whatsappDailyModel = mongoose.model('whatsapp_daily', whatsappDailySchema);
