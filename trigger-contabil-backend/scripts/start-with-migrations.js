const { spawn, spawnSync } = require('node:child_process');

const MAX_ATTEMPTS = 5;
const RETRY_DELAY_MS = 10000;
const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function applyMigrations() {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    console.log(`Aplicando migracoes Prisma (tentativa ${attempt}/${MAX_ATTEMPTS})...`);

    const result = spawnSync(npxCommand, ['prisma', 'migrate', 'deploy'], {
      stdio: 'inherit',
      env: process.env,
    });

    if (result.status === 0) return;

    if (attempt < MAX_ATTEMPTS) {
      console.warn(
        `Nao foi possivel acessar o banco. Nova tentativa em ${RETRY_DELAY_MS / 1000}s.`,
      );
      await wait(RETRY_DELAY_MS);
    }
  }

  throw new Error('Nao foi possivel aplicar as migracoes apos cinco tentativas.');
}

async function start() {
  await applyMigrations();

  const server = spawn(npmCommand, ['start'], {
    stdio: 'inherit',
    env: process.env,
  });

  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.on(signal, () => server.kill(signal));
  }

  server.on('error', (error) => {
    console.error('Erro ao iniciar o servidor:', error);
    process.exit(1);
  });

  server.on('exit', (code, signal) => {
    if (signal) process.kill(process.pid, signal);
    else process.exit(code ?? 1);
  });
}

start().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

