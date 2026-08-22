import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { validarConfiguracaoSegura } from './config/security';

const PORT = process.env.PORT || 3000;

validarConfiguracaoSegura();

app.listen(PORT, () => {
  console.log(`Servidor Trigger Contábil rodando na porta ${PORT}`);
});
