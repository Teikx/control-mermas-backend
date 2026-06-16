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
exports.LoteInventario = exports.LoteEstado = void 0;
const typeorm_1 = require("typeorm");
const producto_entity_1 = require("../../productos/entities/producto.entity");
var LoteEstado;
(function (LoteEstado) {
    LoteEstado["ACTIVO"] = "ACTIVO";
    LoteEstado["REVISADO"] = "REVISADO";
})(LoteEstado || (exports.LoteEstado = LoteEstado = {}));
let LoteInventario = class LoteInventario {
    id;
    producto_id;
    cantidad_inicial;
    cantidad_actual;
    fecha_vencimiento;
    estado;
    producto;
};
exports.LoteInventario = LoteInventario;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], LoteInventario.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], LoteInventario.prototype, "producto_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], LoteInventario.prototype, "cantidad_inicial", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], LoteInventario.prototype, "cantidad_actual", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", Date)
], LoteInventario.prototype, "fecha_vencimiento", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: LoteEstado,
        default: LoteEstado.ACTIVO,
    }),
    __metadata("design:type", String)
], LoteInventario.prototype, "estado", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => producto_entity_1.Producto),
    (0, typeorm_1.JoinColumn)({ name: 'producto_id' }),
    __metadata("design:type", producto_entity_1.Producto)
], LoteInventario.prototype, "producto", void 0);
exports.LoteInventario = LoteInventario = __decorate([
    (0, typeorm_1.Entity)('lotes_inventario')
], LoteInventario);
//# sourceMappingURL=lotes-inventario.entity.js.map