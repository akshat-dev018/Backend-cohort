import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import app from './app/app.js';
import passport from './config/passport.js';
import authRoutes from './routes/auth.routes.js';

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(passport.initialize());

app.use('/auth', authRoutes);

const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log('API on', PORT));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });