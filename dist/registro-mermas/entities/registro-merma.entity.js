"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistroMerma = void 0;
const typeorm_1 = require("typeorm");
const lotes_inventario_entity_1 = require("../../lotes-inventario/entities/lotes-inventario.entity");
let RegistroMerma = class RegistroMerma {
    id;
    lote_id;
    cantidad_mermada;
    fecha_reporte;
    lote;
};
exports.RegistroMerma = RegistroMerma;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], RegistroMerma.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], RegistroMerma.prototype, "lote_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], RegistroMerma.prototype, "cantidad_mermada", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'fecha_reporte', type: 'timestamp' }),
    __metadata("design:type", Date)
], RegistroMerma.prototype, "fecha_reporte", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lotes_inventario_entity_1.LoteInventario),
    (0, typeorm_1.JoinColumn)({ name: 'lote_id' }),
    __metadata("design:type", lotes_inventario_entity_1.LoteInventario)
], RegistroMerma.prototype, "lote", void 0);
exports.RegistroMerma = RegistroMerma = __decorate([
    (0, typeorm_1.Entity)('registro_mermas')
], RegistroMerma);
//# sourceMappingURL=registro-merma.entity.js.map