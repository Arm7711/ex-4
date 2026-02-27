import 'dotenv/config';
import http from 'http';
import app from './app.js';
import Socket from './socket/Socket.js';
import sequelize from './db/sequalize.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

await Socket.init(server);

await sequelize.sync({ alter: true });
console.log('Database synced.');

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
