import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Producto } from './entities/producto.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  create(createProductoDto: CreateProductoDto): Promise<Producto> {
    const { alerta_dias_previos, alerta_frecuencia, alerta_al_vencer, ...rest } = createProductoDto;
    const newProducto = this.productoRepository.create({
      ...rest,
      alertaDiasPrevios: alerta_dias_previos,
      alertaFrecuencia: alerta_frecuencia,
      alertaAlVencer: alerta_al_vencer,
    });
    return this.productoRepository.save(newProducto);
  }

  findAll(): Promise<Producto[]> {
    return this.productoRepository.find();
  }

  async findOne(id: number): Promise<Producto> {
    const producto = await this.productoRepository.findOneBy({ id });
    if (!producto) {
      throw new NotFoundException(`Producto with ID #${id} not found`);
    }
    return producto;
  }

  async update(
    id: number,
    updateProductoDto: UpdateProductoDto,
  ): Promise<Producto> {
    const { alerta_dias_previos, alerta_frecuencia, alerta_al_vencer, ...rest } = updateProductoDto;
    
    const mappedUpdate: any = { ...rest };
    if (alerta_dias_previos !== undefined) mappedUpdate.alertaDiasPrevios = alerta_dias_previos;
    if (alerta_frecuencia !== undefined) mappedUpdate.alertaFrecuencia = alerta_frecuencia;
    if (alerta_al_vencer !== undefined) mappedUpdate.alertaAlVencer = alerta_al_vencer;

    const producto = await this.productoRepository.preload({
      id,
      ...mappedUpdate,
    });
    if (!producto) {
      throw new NotFoundException(`Producto with ID #${id} not found`);
    }
    return this.productoRepository.save(producto);
  }

  async remove(id: number): Promise<void> {
    const result = await this.productoRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Producto with ID #${id} not found`);
    }
  }
}
