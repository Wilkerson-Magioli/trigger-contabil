import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const pastaUploads = path.resolve(process.cwd(), 'uploads');
const variaveisR2 = [
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET'
] as const;

function configuracaoR2() {
  const valores = variaveisR2.map((nome) => process.env[nome]?.trim());
  const preenchidas = valores.filter(Boolean).length;

  if (preenchidas === 0) return null;
  if (preenchidas !== variaveisR2.length) {
    const ausentes = variaveisR2.filter((_, indice) => !valores[indice]);
    throw new Error(`Configuração incompleta do R2. Variáveis ausentes: ${ausentes.join(', ')}`);
  }

  const [accountId, accessKeyId, secretAccessKey, bucket] = valores as string[];
  return { accountId, accessKeyId, secretAccessKey, bucket };
}

function clienteR2() {
  const config = configuracaoR2();
  if (!config) return null;

  return {
    bucket: config.bucket,
    client: new S3Client({
      region: 'auto',
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey
      }
    })
  };
}

function nomeSeguro(nomeOriginal: string) {
  const nome = path.basename(nomeOriginal)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return nome || 'arquivo';
}

export function chaveDoArquivo(caminho: string) {
  const normalizado = caminho.replace(/\\/g, '/');
  return normalizado.split('/').pop() || '';
}

export async function salvarArquivo(file: Express.Multer.File) {
  const chave = `${Date.now()}-${crypto.randomUUID()}-${nomeSeguro(file.originalname)}`;
  const r2 = clienteR2();

  if (r2) {
    await r2.client.send(new PutObjectCommand({
      Bucket: r2.bucket,
      Key: chave,
      Body: file.buffer,
      ContentType: file.mimetype || 'application/octet-stream'
    }));
    return chave;
  }

  await fs.mkdir(pastaUploads, { recursive: true });
  await fs.writeFile(path.join(pastaUploads, chave), file.buffer);
  return chave;
}

export async function urlTemporariaArquivo(caminho: string) {
  const chave = chaveDoArquivo(caminho);
  if (!chave) return null;

  try {
    await fs.access(path.join(pastaUploads, chave));
    return null;
  } catch {
    // O arquivo não está no legado local; tenta o armazenamento persistente.
  }

  const r2 = clienteR2();
  if (!r2) return null;

  return getSignedUrl(
    r2.client,
    new GetObjectCommand({ Bucket: r2.bucket, Key: chave }),
    { expiresIn: 300 }
  );
}

export async function carregarArquivo(caminho: string) {
  const chave = chaveDoArquivo(caminho);
  if (!chave) return null;

  try {
    return await fs.readFile(path.join(pastaUploads, chave));
  } catch {
    // O arquivo não está no legado local; tenta o armazenamento persistente.
  }

  const r2 = clienteR2();
  if (!r2) return null;

  const resposta = await r2.client.send(new GetObjectCommand({
    Bucket: r2.bucket,
    Key: chave
  }));

  if (!resposta.Body) return null;
  return Buffer.from(await resposta.Body.transformToByteArray());
}
