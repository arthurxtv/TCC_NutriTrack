import express from 'express';
import {router} from './routes/Index'

const server = express();

interface teste{}

server.use(express.json());
server.use(router);

export {server};