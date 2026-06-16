import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Producto } from '../../productos/entities/producto.entity';

export enum LoteEstado {
  ACTIVO = 'ACTIVO',
  REVISADO = 'REVISADO',
}

@Entity('lotes_inventario')
export class LoteInventario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  producto_id: number;

  @Column({ type: 'int' })
  cantidad_inicial: number;

  @Column({ type: 'int' })
  cantidad_actual: number;

  @Column({ type: 'date' })
  fecha_vencimiento: Date;

  @Column({
    type: 'enum',
    enum: LoteEstado,
    default: LoteEstado.ACTIVO,
  })
  estado: LoteEstado;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;
}
