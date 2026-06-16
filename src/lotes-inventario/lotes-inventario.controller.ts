import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LotesInventarioService } from './lotes-inventario.service';
import { CreateLoteInventarioDto } from './dto/create-lotes-inventario.dto';
import { UpdateLoteInventarioDto } from './dto/update-lotes-inventario.dto';
import { RegistrarMermaDto } from './dto/registrar-merma.dto';

@Controller('lotes-inventario')
export class LotesInventarioController {
  constructor(
    private readonly lotesInventarioService: LotesInventarioService,
  ) {}

  @Post(':id/registrar-merma')
  @HttpCode(HttpStatus.NO_CONTENT)
  registrarMerma(
    @Param('id') id: string,
    @Body() registrarMermaDto: RegistrarMermaDto,
  ) {
    return this.lotesInventarioService.registrarMerma(+id, registrarMermaDto);
  }

  @Patch(':id/marcar-revisado')
  marcarComoRevisado(@Param('id') id: string) {
    return this.lotesInventarioService.marcarComoRevisado(+id);
  }

  // --- EXISTING CRUD ENDPOINTS ---
  @Post()
  create(@Body() createLoteInventarioDto: CreateLoteInventarioDto) {
    return this.lotesInventarioService.create(createLoteInventarioDto);
  }

  @Get()
  findAll() {
    return this.lotesInventarioService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.lotesInventarioService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateLotesInventarioDto: UpdateLoteInventarioDto,
  ) {
    return this.lotesInventarioService.update(+id, updateLotesInventarioDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.lotesInventarioService.remove(+id);
  }
}
