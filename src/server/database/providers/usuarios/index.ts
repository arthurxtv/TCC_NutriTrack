import * as create from "../usuarios/Create";
import * as get from "../usuarios/getByEmail";
import * as read from "../usuarios/Read";
import * as remove from "../usuarios/Remove";
import * as update from "../usuarios/Update";


export const UsuariosProvider = {
  ...create,
  ...get,
  ...read,
  ...update,
  ...remove
};