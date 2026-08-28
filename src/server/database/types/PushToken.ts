export interface PushToken {
  id: number;
  usuario_id: number;
  token: string;
  criado_em: Date;
}

export interface CriarPushTokenProps {
  usuario_id: number;
  token: string;
}