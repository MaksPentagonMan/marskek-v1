import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    await app.listen(process.env.BACKEND_PORT || 8787);
    console.log('Server running at http://localhost:8787');
}
await bootstrap();
//# sourceMappingURL=main.js.map