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
exports.Producto = exports.AlertaFrecuencia = void 0;
const typeorm_1 = require("typeorm");
var AlertaFrecuencia;
(function (AlertaFrecuencia) {
    AlertaFrecuencia["UNICA"] = "UNICA";
    AlertaFrecuencia["DIARIA"] = "DIARIA";
})(AlertaFrecuencia || (exports.AlertaFrecuencia = AlertaFrecuencia = {}));
let Producto = class Producto {
    id;
    nombre;
    imagen_url;
    alertaDiasPrevios;
    alertaFrecuencia;
    alertaAlVencer;
};
exports.Producto = Producto;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Producto.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], Producto.prototype, "nombre", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Producto.prototype, "imagen_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 5, name: 'alerta_dias_previos' }),
    __metadata("design:type", Number)
], Producto.prototype, "alertaDiasPrevios", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: AlertaFrecuencia,
        default: AlertaFrecuencia.UNICA,
        name: 'alerta_frecuencia',
    }),
    __metadata("design:type", String)
], Producto.prototype, "alertaFrecuencia", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true, name: 'alerta_al_vencer' }),
    __metadata("design:type", Boolean)
], Producto.prototype, "alertaAlVencer", void 0);
exports.Producto = Producto = __decorate([
    (0, typeorm_1.Entity)('productos')
], Producto);
//# sourceMappingURL=producto.entity.js.map