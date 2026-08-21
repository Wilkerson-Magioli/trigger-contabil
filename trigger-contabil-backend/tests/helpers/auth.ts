import jwt from 'jsonwebtoken';
import { TipoAcesso } from '@prisma/client';

export function tokenDeTeste(
  tipoAcesso: TipoAcesso,
  id = 1,
  email = 'usuario@teste.com'
) {
  return jwt.sign(
    { id, email, tipoAcesso },
    process.env.JWT_SECRET as string,
    { expiresIn: '1h' }
  );
}
