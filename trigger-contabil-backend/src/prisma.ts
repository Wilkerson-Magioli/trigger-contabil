import { PrismaClient } from '@prisma/client';
import { obterOrganizacaoId } from './context/tenantContext';

export const prismaSemEscopo = new PrismaClient();

const modelosComTenant = new Set([
  'Usuario', 'Cliente', 'Tarefa', 'Documento', 'Financeiro',
  'Notificacao', 'Comunicado', 'Importacao', 'FaturaSaas', 'AuditoriaSaas'
]);

export function aplicarEscopoTenant(
  model: string,
  operation: string,
  args: Record<string, any>,
  organizacaoId?: number
) {
  if (!organizacaoId || !modelosComTenant.has(model)) return args;

  if (operation === 'create') {
    args.data = { ...args.data, organizacaoId };
  } else if (operation === 'createMany') {
    args.data = Array.isArray(args.data)
      ? args.data.map((item: object) => ({ ...item, organizacaoId }))
      : { ...args.data, organizacaoId };
  } else if (operation === 'upsert') {
    args.where = { ...args.where, organizacaoId };
    args.create = { ...args.create, organizacaoId };
  } else {
    args.where = { ...(args.where || {}), organizacaoId };
  }

  return args;
}

export const prisma = prismaSemEscopo.$extends({
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const organizacaoId = obterOrganizacaoId();
        const parametros = aplicarEscopoTenant(
          model,
          operation,
          args as Record<string, any>,
          organizacaoId
        );
        return query(args);
      }
    }
  }
});
