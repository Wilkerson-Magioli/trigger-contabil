import { TipoAcesso } from '@prisma/client';
import { prisma } from '../prisma';

export async function validarClienteDoTenant(clienteId?: number | null) {
  if (!clienteId) return;
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId }, select: { id: true } });
  if (!cliente) throw new Error('Cliente não encontrado nesta organização.');
}

export async function validarFuncionarioDoTenant(usuarioId?: number | null) {
  if (!usuarioId) return;
  const usuario = await prisma.usuario.findFirst({
    where: { id: usuarioId, tipoAcesso: TipoAcesso.FUNCIONARIO, ativo: true },
    select: { id: true }
  });
  if (!usuario) throw new Error('Funcionário não encontrado nesta organização.');
}
