import * as jwt from 'jsonwebtoken';

interface JWTdata {
  uid : Number
};

const sign = (data: JWTdata): string|'JWT_SECRET não foi encontrado'  => {
  if(!process.env.JWT_SECRET){
    return 'JWT_SECRET não foi encontrado';
  }
  return jwt.sign(data, process.env.JWT_SECRET, {expiresIn: '24h'});
};

const verify = (token : string): JWTdata | 'JWT_SECRET não foi encontrado' | 'Token inválido' => {
  if(!process.env.JWT_SECRET){
    return 'JWT_SECRET não foi encontrado';
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if(typeof decoded === 'string'){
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