"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const productos_module_1 = require("./productos/productos.module");
const lotes_inventario_module_1 = require("./lotes-inventario/lotes-inventario.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const usuarios_module_1 = require("./usuarios/usuarios.module");
const schedule_1 = require("@nestjs/schedule");
const notificaciones_module_1 = require("./notificaciones/notificaciones.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const host = configService.get('DB_HOST') || 'localhost';
                    const sslEnv = configService.get('DB_SSL');
                    const useSsl = sslEnv === 'true' || (sslEnv !== 'false' && host !== 'localhost' && host !== '127.0.0.1');
                    return {
                        type: 'mysql',
                        host,
                        port: configService.get('DB_PORT') || 3306,
                        username: configService.get('DB_USERNAME'),
                        password: configService.get('DB_PASSWORD'),
                        database: configService.get('DB_DATABASE'),
                        entities: [__dirname + '/**/*.entity{.ts,.js}'],
                        synchronize: configService.get('DB_SYNCHRONIZE') === 'true',
                        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
                    };
                },
            }),
            auth_module_1.AuthModule,
            productos_module_1.ProductosModule,
            lotes_inventario_module_1.LotesInventarioModule,
            dashboard_module_1.DashboardModule,
            usuarios_module_1.UsuariosModule,
            schedule_1.ScheduleModule.forRoot(),
            notificaciones_module_1.NotificacionesModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map