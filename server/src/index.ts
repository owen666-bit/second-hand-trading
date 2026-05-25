import { config } from './config';
import { runMigrations } from './config/database';
import app from './app';

runMigrations();

app.listen(config.PORT, () => {
  console.log(`Server running at http://localhost:${config.PORT}`);
});
