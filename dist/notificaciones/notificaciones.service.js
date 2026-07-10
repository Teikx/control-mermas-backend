"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var NotificacionesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificacionesService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nodemailer = __importStar(require("nodemailer"));
const config_1 = require("@nestjs/config");
const lotes_inventario_entity_1 = require("../lotes-inventario/entities/lotes-inventario.entity");
const producto_entity_1 = require("../productos/entities/producto.entity");
const user_entity_1 = require("../usuarios/entities/user.entity");
let NotificacionesService = NotificacionesService_1 = class NotificacionesService {
    loteRepository;
    userRepository;
    configService;
    logger = new common_1.Logger(NotificacionesService_1.name);
    transporter;
    constructor(loteRepository, userRepository, configService) {
        this.loteRepository = loteRepository;
        this.userRepository = userRepository;
        this.configService = configService;
        this.transporter = nodemailer.createTransport({
            host: this.configService.get('SMTP_HOST') || 'smtp.example.com',
            port: this.configService.get('SMTP_PORT') || 587,
            secure: false,
            auth: {
                user: this.configService.get('SMTP_USER') || 'user',
                pass: this.configService.get('SMTP_PASSWORD') || 'pass',
            },
        });
    }
    async handleCron() {
        this.logger.log('Iniciando validación diaria de lotes por vencer...');
        try {
            await this.procesarNotificacionesDiarias();
            this.logger.log('Lógica diaria de alertas ejecutada exitosamente.');
            const pingUrl = this.configService.get('HEALTHCHECKS_PING_URL');
            if (pingUrl) {
                await fetch(pingUrl)
                    .then(() => this.logger.log('Ping enviado con éxito a Healthchecks.io'))
                    .catch((err) => this.logger.error('Error al enviar ping a Healthchecks.io:', err));
            }
        }
        catch (error) {
            this.logger.error('FALLO CRÍTICO en la ejecución del Cron Job de alertas:', error);
            const sentryDsn = this.configService.get('SENTRY_DSN');
            if (sentryDsn) {
                try {
                    const Sentry = require('@sentry/node');
                    Sentry.captureException(error);
                }
                catch (e) {
                    this.logger.error('Error al capturar excepción en Sentry:', e);
                }
            }
        }
    }
    async procesarNotificacionesDiarias() {
        const lotesActivos = await this.loteRepository.find({
            where: { estado: lotes_inventario_entity_1.LoteEstado.ACTIVO },
            relations: { producto: true },
        });
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const lotesAAlertar = [];
        for (const lote of lotesActivos) {
            if (!lote.producto)
                continue;
            const fechaVencimiento = new Date(lote.fecha_vencimiento);
            fechaVencimiento.setHours(0, 0, 0, 0);
            fechaVencimiento.setDate(fechaVencimiento.getDate() + 1);
            const diffTime = fechaVencimiento.getTime() - hoy.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const { alertaDiasPrevios, alertaFrecuencia, alertaAlVencer } = lote.producto;
            let debeAlertar = false;
            if (diffDays === 0 && alertaAlVencer) {
                debeAlertar = true;
            }
            else if (diffDays < 0) {
                debeAlertar = true;
            }
            else if (diffDays > 0 && diffDays <= alertaDiasPrevios) {
                if (alertaFrecuencia === producto_entity_1.AlertaFrecuencia.DIARIA) {
                    debeAlertar = true;
                }
                else if (alertaFrecuencia === producto_entity_1.AlertaFrecuencia.UNICA &&
                    diffDays === alertaDiasPrevios) {
                    debeAlertar = true;
                }
            }
            if (debeAlertar) {
                lotesAAlertar.push(lote);
            }
        }
        if (lotesAAlertar.length > 0) {
            await this.enviarCorreoResumen(lotesAAlertar);
        }
        else {
            this.logger.debug('No hay lotes para alertar el día de hoy.');
        }
        return { procesados: lotesActivos.length, alertados: lotesAAlertar.length };
    }
    async enviarCorreoResumen(lotes) {
        const usuarios = await this.userRepository.find({ select: { email: true } });
        const correos = usuarios.map((u) => u.email).filter(Boolean);
        const defaultDestinatario = this.configService.get('MAIL_TO', 'encargado@tienda.com');
        const destinatario = correos.length > 0 ? correos.join(', ') : defaultDestinatario;
        let htmlContent = `
      <h2>Resumen Diario: Lotes Próximos a Vencer o Vencidos</h2>
      <p>Se requiere revisión física de los siguientes lotes:</p>
      <table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse;">
        <thead>
          <tr>
            <th>ID Lote</th>
            <th>Producto</th>
            <th>Cantidad Actual</th>
            <th>Fecha Vencimiento</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
    `;
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        for (const lote of lotes) {
            const v = new Date(lote.fecha_vencimiento);
            v.setDate(v.getDate() + 1);
            v.setHours(0, 0, 0, 0);
            const diffTime = v.getTime() - hoy.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            let estadoTexto = '';
            if (diffDays < 0)
                estadoTexto = '<span style="color:red">VENCIDO</span>';
            else if (diffDays === 0)
                estadoTexto = '<span style="color:orange">VENCE HOY</span>';
            else
                estadoTexto = `Vence en ${diffDays} días`;
            htmlContent += `
        <tr>
          <td>${lote.id}</td>
          <td>${lote.producto.nombre}</td>
          <td>${lote.cantidad_actual}</td>
          <td>${lote.fecha_vencimiento}</td>
          <td>${estadoTexto}</td>
        </tr>
      `;
        }
        htmlContent += `
        </tbody>
      </table>
      <br/>
      <p>Por favor, ingrese al sistema para registrar mermas o marcarlos como revisados (si se vendieron en su totalidad).</p>
    `;
        try {
            await this.transporter.sendMail({
                from: '"Control Mermas" <noreply@controlmermas.com>',
                to: destinatario,
                subject: 'ALERTA: Revisión de Lotes por Vencimiento',
                html: htmlContent,
            });
            this.logger.log(`Correo de resumen enviado exitosamente a ${destinatario} (${lotes.length} lotes)`);
        }
        catch (error) {
            this.logger.error('Error al enviar el correo de resumen', error);
        }
    }
};
exports.NotificacionesService = NotificacionesService;
__decorate([
    (0, schedule_1.Cron)('55 22 * * *', {
        name: 'checkMermasDiarias',
        timeZone: 'America/Bogota',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], NotificacionesService.prototype, "handleCron", null);
exports.NotificacionesService = NotificacionesService = NotificacionesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lotes_inventario_entity_1.LoteInventario)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        config_1.ConfigService])
], NotificacionesService);
//# sourceMappingURL=notificaciones.service.js.map