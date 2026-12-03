import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

process.loadEnvFile(new URL('../../.env', import.meta.url));

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  const port = process.env.BACKEND_PORT || 8787;
  await app.listen(port);
  console.log(`Server running at http://localhost:${port}`);
}

await bootstrap();
