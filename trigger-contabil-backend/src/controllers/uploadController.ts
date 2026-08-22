import { Response } from 'express';
import { TipoAcesso } from '@prisma/client';
import path from 'path';

import { prisma } from '../prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { carregarArquivo, chaveDoArquivo } from '../services/storageService';

export async function servirUpload(req: AuthRequest, res: Response) {
  try {
    const parametro = req.params.arquivo;
    const chave = chaveDoArquivo(Array.isArray(parametro) ? parametro[0] : parametro);
    if (!chave) return res.status(404).json({ erro: 'Arquivo não encontrado.' });

    if (req.usuario?.tipoAcesso === TipoAcesso.CLIENTE) {
      const cliente = await prisma.cliente.findUnique({
        where: { usuarioId: req.usuario.id }
      });

      if (!cliente) return res.status(403).json({ erro: 'Acesso negado.' });

      const [documento, importacao] = await Promise.all([
        prisma.documento.findFirst({
          where: { arquivo: { endsWith: chave }, clienteId: cliente.id }
        }),
        prisma.importacao.findFirst({
          where: { caminho: { endsWith: chave }, clienteId: cliente.id }
        })
      ]);

      if (!documento && !importacao) {
        return res.status(403).json({ erro: 'Acesso negado a este arquivo.' });
      }
    }

    const arquivo = await carregarArquivo(chave);
    if (!arquivo) return res.status(404).json({ erro: 'Arquivo não encontrado.' });

    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(chave)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.type(path.extname(chave) || 'application/octet-stream');
    return res.send(arquivo);
  } catch (error) {
    console.error('ERRO AO SERVIR UPLOAD:', error);
    return res.status(500).json({ erro: 'Erro ao acessar arquivo.' });
  }
}
