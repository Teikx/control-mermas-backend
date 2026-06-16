import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum AlertaFrecuencia {
  UNICA = 'UNICA',
  DIARIA = 'DIARIA',
}

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 150 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  imagen_url: string;

  @Column({ type: 'int', default: 5, name: 'alerta_dias_previos' })
  alertaDiasPrevios: number;

  @Column({
    type: 'enum',
    enum: AlertaFrecuencia,
    default: AlertaFrecuencia.UNICA,
    name: 'alerta_frecuencia',
  })
  alertaFrecuencia: AlertaFrecuencia;

  @Column({ type: 'boolean', default: true, name: 'alerta_al_vencer' })
  alertaAlVencer: boolean;
}
