import * as jwt from 'jsonwebtoken';

interface JWTdata {
  uid: number;
  purpose?: string;
  authVersion?: number;
};

const sign = (data: JWTdata, expiresIn: string = '24h'): string | 'JWT_SECRET não foi encontrado' => {
  if (!process.env.JWT_SECRET) {
    return 'JWT_SECRET não foi encontrado';
  }
  return jwt.sign({ purpose: 'access', authVersion: 0, ...data }, process.env.JWT_SECRET,
    { expiresIn, algorithm: 'HS256' } as jwt.SignOptions);
};

const verify = (token: string): JWTdata | 'JWT_SECRET não foi encontrado' | 'Token inválido' => {
  if (!process.env.JWT_SECRET) {
    return 'JWT_SECRET não foi encontrado';
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof decoded === 'string' || !Number.isSafeInteger(decoded.uid) || decoded.uid <= 0 ||
      decoded.purpose !== 'access' || !Number.isSafeInteger(decoded.authVersion) || decoded.authVersion < 0 ||
      typeof decoded.exp !== 'number') {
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
