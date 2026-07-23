import * as create from "../usuarios/Create";
import * as get from "../usuarios/getByEmail";


export const UsuariosProvider = {
  ...create,
  ...get
};