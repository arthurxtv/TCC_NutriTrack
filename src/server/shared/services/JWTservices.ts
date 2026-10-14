import * as jwt from 'jsonwebtoken';

interface JWTdata {
  uid: number,
  purpose?: string
};

const sign = (data: JWTdata, expiresIn: string = '24h'): string | 'JWT_SECRET não foi encontrado' => {
  if (!process.env.JWT_SECRET) {
    return 'JWT_SECRET não foi encontrado';
  }
  return jwt.sign(data, process.env.JWT_SECRET, { expiresIn } as jwt.SignOptions);
};

const verify = (token: string): JWTdata | 'JWT_SECRET não foi encontrado' | 'Token inválido' => {
  if (!process.env.JWT_SECRET) {
    return 'JWT_SECRET não foi encontrado';
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof decoded === 'string') {
      return 'Token inválido';
    }

    return decoded as JWTdata;
  } catch (error) {
    return 'Token inválido';
  }
};
export const JWTservice = {
  sign,
  verify
};