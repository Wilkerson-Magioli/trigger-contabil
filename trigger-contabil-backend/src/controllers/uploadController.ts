import { Request, Response } from 'express';
import path from 'path';

import { chaveDoArquivo, urlTemporariaArquivo } from '../services/storageService';

export async function servirUpload(req: Request, res: Response) {
  try {
    const parametro = req.params.arquivo;
    const chave = chaveDoArquivo(Array.isArray(parametro) ? parametro[0] : parametro);
    if (!chave) return res.status(404).json({ erro: 'Arquivo não encontrado.' });

    const url = await urlTemporariaArquivo(chave);
    if (url) return res.redirect(302, url);

    return res.sendFile(path.resolve(process.cwd(), 'uploads', chave), (error) => {
      if (error && !res.headersSent) {
        res.status(404).json({ erro: 'Arquivo não encontrado.' });
      }
    });
  } catch (error) {
    console.error('ERRO AO SERVIR UPLOAD:', error);
    return res.status(500).json({ erro: 'Erro ao acessar arquivo.' });
  }
}
