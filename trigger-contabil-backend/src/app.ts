import express from 'express';
import cors from 'cors';
import path from 'path';

import authRoutes from './routes/authRoutes';
import clienteRoutes from './routes/clienteRoutes';
import tarefaRoutes from './routes/tarefaRoutes';
import documentoRoutes from './routes/documentoRoutes';
import financeiroRoutes from './routes/financeiroRoutes';
import notificacaoRoutes from './routes/notificacaoRoutes';
import comunicadoRoutes from './routes/comunicadoRoutes';
import arquivoRoutes from './routes/arquivoRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import portalClienteRoutes from './routes/portalClienteRoutes';

const app = express();

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  process.env.FRONTEND_URL
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origem não permitida pelo CORS'));
    },
    credentials: true
  })
);

app.use(express.json());

app.use(
  '/uploads',
  express.static(path.resolve(process.cwd(), 'uploads'))
);

app.get('/', (req, res) => {
  res.json({
    mensagem: 'API Trigger Contábil funcionando!'
  });
});

app.use('/auth', authRoutes);
app.use('/clientes', clienteRoutes);
app.use('/tarefas', tarefaRoutes);
app.use('/documentos', documentoRoutes);
app.use('/financeiro', financeiroRoutes);
app.use('/notificacoes', notificacaoRoutes);
app.use('/comunicados', comunicadoRoutes);
app.use('/arquivos', arquivoRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/portal-cliente', portalClienteRoutes);

export default app;