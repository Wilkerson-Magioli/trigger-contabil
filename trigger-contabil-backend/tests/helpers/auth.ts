import jwt from 'jsonwebtoken';
import { NivelAcesso, TipoAcesso } from '@prisma/client';

export function tokenDeTeste(
  tipoAcesso: TipoAcesso,
  id = 1,
  email = 'usuario@teste.com',
  nivelAcesso?: NivelAcesso
) {
  return jwt.sign(
    { id, email, tipoAcesso, nivelAcesso },
    process.env.JWT_SECRET as string,
    { expiresIn: '1h' }
  );
}
