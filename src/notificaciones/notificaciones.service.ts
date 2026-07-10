import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import {
  LoteInventario,
  LoteEstado,
} from '../lotes-inventario/entities/lotes-inventario.entity';
import { AlertaFrecuencia } from '../productos/entities/producto.entity';
import { User } from '../usuarios/entities/user.entity';

@Injectable()
export class NotificacionesService {
  private readonly logger = new Logger(NotificacionesService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(LoteInventario)
    private loteRepository: Repository<LoteInventario>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {
    // Configurar nodemailer
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST') || 'smtp.example.com',
      port: this.configService.get<number>('SMTP_PORT') || 587,
      secure: false, // true para 465, false para otros puertos
      auth: {
        user: this.configService.get<string>('SMTP_USER') || 'user',
        pass: this.configService.get<string>('SMTP_PASSWORD') || 'pass',
      },
    });
  }

  // Se ejecuta todos los días a las 22:55 PM (Temporal para pruebas)
  @Cron('55 22 * * *', {
    name: 'checkMermasDiarias',
    timeZone: 'America/Bogota', // Ajustar zona horaria si es necesario
  })
  async handleCron() {
    this.logger.log('Iniciando validación diaria de lotes por vencer...');
    try {
      await this.procesarNotificacionesDiarias();
      this.logger.log('Lógica diaria de alertas ejecutada exitosamente.');

      // Ping a Healthchecks.io para registrar ejecución exitosa
      const pingUrl = this.configService.get<string>('HEALTHCHECKS_PING_URL');
      if (pingUrl) {
        await fetch(pingUrl)
          .then(() => this.logger.log('Ping enviado con éxito a Healthchecks.io'))
          .catch((err) => this.logger.error('Error al enviar ping a Healthchecks.io:', err));
      }
    } catch (error) {
      this.logger.error('FALLO CRÍTICO en la ejecución del Cron Job de alertas:', error);

      // Integración opcional con Sentry
      const sentryDsn = this.configService.get<string>('SENTRY_DSN');
      if (sentryDsn) {
        try {
          const Sentry = require('@sentry/node');
          Sentry.captureException(error);
        } catch (e) {
          this.logger.error('Error al capturar excepción en Sentry:', e);
        }
      }
    }
  }

  async procesarNotificacionesDiarias() {
    const lotesActivos = await this.loteRepository.find({
      where: { estado: LoteEstado.ACTIVO },
      relations: { producto: true },
    });

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // Normalizar a medianoche

    const lotesAAlertar: LoteInventario[] = [];

    for (const lote of lotesActivos) {
      if (!lote.producto) continue;

      const fechaVencimiento = new Date(lote.fecha_vencimiento);
      // Para asegurar que comparamos solo fechas sin horas
      fechaVencimiento.setHours(0, 0, 0, 0);
      fechaVencimiento.setDate(fechaVencimiento.getDate() + 1); // Compensar posible offset de timezone en BD

      const diffTime = fechaVencimiento.getTime() - hoy.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      const { alertaDiasPrevios, alertaFrecuencia, alertaAlVencer } =
        lote.producto;

      let debeAlertar = false;

      // 1. Si está venciendo HOY y la alerta obligatoria está activa
      if (diffDays === 0 && alertaAlVencer) {
        debeAlertar = true;
      }
      // 2. Si ya está vencido (diffDays < 0), podemos seguir alertando o no (se asume que sí si no lo han revisado)
      else if (diffDays < 0) {
        debeAlertar = true; // Lote crítico, ya venció
      }
      // 3. Si está dentro de la ventana de días previos
      else if (diffDays > 0 && diffDays <= alertaDiasPrevios) {
        if (alertaFrecuencia === AlertaFrecuencia.DIARIA) {
          debeAlertar = true; // Todos los días en la ventana
        } else if (
          alertaFrecuencia === AlertaFrecuencia.UNICA &&
          diffDays === alertaDiasPrevios
        ) {
          debeAlertar = true; // Solo el primer día de la ventana
        }
      }

      if (debeAlertar) {
        lotesAAlertar.push(lote);
      }
    }

    if (lotesAAlertar.length > 0) {
      await this.enviarCorreoResumen(lotesAAlertar);
    } else {
      this.logger.debug('No hay lotes para alertar el día de hoy.');
    }
    
    return { procesados: lotesActivos.length, alertados: lotesAAlertar.length };
  }

  private async enviarCorreoResumen(lotes: LoteInventario[]) {
    // Buscar todos los usuarios en la base de datos
    const usuarios = await this.userRepository.find({ select: { email: true } });
    const correos = usuarios.map((u) => u.email).filter(Boolean);

    const defaultDestinatario = this.configService.get<string>(
      'MAIL_TO',
      'encargado@tienda.com',
    );

    const destinatario =
      correos.length > 0 ? correos.join(', ') : defaultDestinatario;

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
      else estadoTexto = `Vence en ${diffDays} días`;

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
      this.logger.log(
        `Correo de resumen enviado exitosamente a ${destinatario} (${lotes.length} lotes)`,
      );
    } catch (error) {
      this.logger.error('Error al enviar el correo de resumen', error);
    }
  }
}
