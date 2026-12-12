import express from 'express';
import cors from 'cors';
import multer from 'multer';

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
import usuarioRoutes from './routes/usuarioRoutes';
import organizacaoRoutes from './routes/organizacaoRoutes';
import relatorioRoutes from './routes/relatorioRoutes';
import saasRoutes from './routes/saasRoutes';
import plataformaRoutes from './routes/plataformaRoutes';
import { servirUpload } from './controllers/uploadController';
import { authMiddleware } from './middlewares/authMiddleware';

const app = express();
app.disable('x-powered-by');

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  process.env.FRONTEND_URL
].filter(Boolean) as string[];

const previewOriginPattern =
  /^https:\/\/trigger-contabil-front-neon-test(?:-[a-z0-9-]+)?\.vercel\.app$/i;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || previewOriginPattern.test(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origem não permitida pelo CORS.'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '1mb' }));

app.get('/uploads/:arquivo', authMiddleware, servirUpload);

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
app.use('/usuarios', usuarioRoutes);
app.use('/organizacoes', organizacaoRoutes);
app.use('/relatorios', relatorioRoutes);
app.use('/saas', saasRoutes);
app.use('/plataforma', plataformaRoutes);

app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!(error instanceof multer.MulterError)) return next(error);

  const mensagem = error.code === 'LIMIT_FILE_SIZE'
    ? 'O arquivo deve possuir no máximo 10 MB.'
    : 'Tipo de arquivo não permitido.';

  return res.status(400).json({ erro: mensagem });
});

export default app;
