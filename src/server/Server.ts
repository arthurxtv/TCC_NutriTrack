import 'dotenv/config';
import express from 'express';

const server = express();

interface teste{}

server.get('/', (req, res) => {
  return res.send("TESTE DE SERVIDOR");
});

export { server };

