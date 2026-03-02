import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
    imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({
            // Le secret est surchargé dans les sign() de AuthService pour access/refresh distincts.
            // Cette config sert de valeur de fallback (JwtService.sign sans options explicites).
            secret: process.env.JWT_SECRET ?? 'change-me-in-production',
            // Cast nécessaire : ms@3 utilise StringValue (branded), mais JWT accepte string à runtime.
            signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN ?? '15m') as unknown as number },
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, AuthRepository, JwtStrategy],
    exports: [JwtModule, AuthRepository],
})
export class AuthModule { }
