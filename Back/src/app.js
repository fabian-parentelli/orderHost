import express from 'express';
import passport from 'passport';
import initializePassport from './config/passport.config.js';
import mongoDB from './dao/mongo.js';
import cors from 'cors';
import env from './config/dotEnv.config.js';
import cookieParser from 'cookie-parser';
import './services/whatsapp.daily.service.js';

import {
    userRouter, configRouter, avatarRouter, productRouter, publicityRouter, 
    orderRouter, messageRouter, sessionRouter, testRouter, customerRouter, noticeRouter, whatsappRouter
} from './routes/index.router.js';

const app = express();
mongoDB();

app.use(cors({ origin: env.frontUrl, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
initializePassport();
app.use(passport.initialize());

app.use('/api/session', sessionRouter);

app.use('/api/user', userRouter);
app.use('/api/config', configRouter);
app.use('/api/avatar', avatarRouter);
app.use('/api/product', productRouter);
app.use('/api/publicity', publicityRouter);
app.use('/api/order', orderRouter);
app.use('/api/message', messageRouter);
app.use('/api/test', testRouter);
app.use('/api/customer', customerRouter);
app.use('/api/notice', noticeRouter);
app.use('/api/whatsapp', whatsappRouter);

app.listen(env.port, () => console.log('Server conected'));
