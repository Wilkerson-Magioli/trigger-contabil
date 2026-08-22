import { Request, Response, NextFunction } from 'express';

type Tentativa = { quantidade: number; reiniciaEm: number };
const tentativas = new Map<string, Tentativa>();
const recuperacoes = new Map<string, Tentativa>();

export function limitarAutenticacao(req: Request, res: Response, next: NextFunction) {
  const agora = Date.now();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const endereco = req.ip || req.socket.remoteAddress || 'desconhecido';
  const chave = `${endereco}:${email}`;
  const atual = tentativas.get(chave);

  if (atual?.reiniciaEm && atual.reiniciaEm <= agora) {
    tentativas.delete(chave);
  }

  const registro = tentativas.get(chave);

  if (registro && registro.quantidade >= 3) {
    res.setHeader('Retry-After', Math.ceil((registro.reiniciaEm - agora) / 1000));
    return res.status(429).json({
      erro: 'Login temporariamente bloqueado após 3 tentativas inválidas. Tente novamente em 15 minutos.'
    });
  }

  res.on('finish', () => {
    if (res.statusCode === 401) {
      const anterior = tentativas.get(chave);
      tentativas.set(chave, {
        quantidade: (anterior?.quantidade || 0) + 1,
        reiniciaEm: anterior?.reiniciaEm || Date.now() + 15 * 60_000
      });
    } else if (res.statusCode >= 200 && res.statusCode < 300) {
      tentativas.delete(chave);
    }
  });

  return next();
}

export function limitarRecuperacaoSenha(req: Request, res: Response, next: NextFunction) {
  const agora = Date.now();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const endereco = req.ip || req.socket.remoteAddress || 'desconhecido';
  const chave = `${endereco}:${email}`;
  const atual = recuperacoes.get(chave);

  if (!atual || atual.reiniciaEm <= agora) {
    recuperacoes.set(chave, { quantidade: 1, reiniciaEm: agora + 15 * 60_000 });
    return next();
  }

  if (atual.quantidade >= 3) {
    res.setHeader('Retry-After', Math.ceil((atual.reiniciaEm - agora) / 1000));
    return res.status(429).json({
      erro: 'Muitas solicitações. Aguarde 15 minutos e tente novamente.'
    });
  }

  atual.quantidade += 1;
  return next();
}
