import { onDatabaseConnect } from "./server/database/knex/environmente";
async function resultado(){ 
  console.log(await onDatabaseConnect());
}

resultado();