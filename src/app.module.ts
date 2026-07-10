import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ProductosModule } from './productos/productos.module';
import { LotesInventarioModule } from './lotes-inventario/lotes-inventario.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificacionesModule } from './notificaciones/notificaciones.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const host = configService.get<string>('DB_HOST') || 'localhost';
        const sslEnv = configService.get<string>('DB_SSL');
        const useSsl = sslEnv === 'true' || (sslEnv !== 'false' && host !== 'localhost' && host !== '127.0.0.1');
        return {
          type: 'mysql',
          host,
          port: configService.get<number>('DB_PORT') || 3306,
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: configService.get<string>('DB_SYNCHRONIZE') === 'true',
          ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        };
      },
    }),
    AuthModule,
    ProductosModule,
    LotesInventarioModule,
    DashboardModule,
    UsuariosModule,
    ScheduleModule.forRoot(),
    NotificacionesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
