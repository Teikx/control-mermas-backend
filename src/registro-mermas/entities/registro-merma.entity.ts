import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { LoteInventario } from '../../lotes-inventario/entities/lotes-inventario.entity';

@Entity('registro_mermas')
export class RegistroMerma {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  lote_id: number;

  @Column({ type: 'int' })
  cantidad_mermada: number;

  @CreateDateColumn({ name: 'fecha_reporte', type: 'timestamp' })
  fecha_reporte: Date;

  @ManyToOne(() => LoteInventario)
  @JoinColumn({ name: 'lote_id' })
  lote: LoteInventario;
}
