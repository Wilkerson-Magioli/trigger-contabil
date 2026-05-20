import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import app from './app';

const PORT = process.env.PORT || 3000;

app.use(
  '/uploads',
  express.static(path.resolve(process.cwd(), 'uploads'))
);

app.listen(PORT, () => {
  console.log(`Servidor Trigger Contábil rodando na porta ${PORT}`);
});