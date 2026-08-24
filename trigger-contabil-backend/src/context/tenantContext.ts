import { AsyncLocalStorage } from 'node:async_hooks';

type TenantContext = { organizacaoId: number };

const storage = new AsyncLocalStorage<TenantContext>();

export function executarNoTenant<T>(organizacaoId: number, callback: () => T): T {
  return storage.run({ organizacaoId }, callback);
}

export function obterOrganizacaoId(): number | undefined {
  return storage.getStore()?.organizacaoId;
}
