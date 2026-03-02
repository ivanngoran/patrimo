import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
    const app = await NestFactory.create(AppModule);

    app.enableCors({
        origin: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000',
        credentials: true,
    });

    const port = process.env.PORT ?? 3001;
    await app.listen(port);
    console.warn(`API Patrimo démarrée sur le port ${port}`);
}

void bootstrap();
