import { Module } from '@nestjs/common';
import { DbModule } from '@patrimo/db';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
    imports: [
        // DbModule est @Global() — PrismaService disponible dans toute l'app
        // Usage : injecter PrismaService uniquement dans *.repository.ts
        DbModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule { }
