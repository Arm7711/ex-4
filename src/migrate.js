import sequelize from './db/sequalize.js';
import './models/index.js'; 

(async () => {
  try {
    await sequelize.sync();
    console.log('All models synchronized successfully.');
  } catch (err) {
    console.error('Database synchronization failed:', err);
  }
})();