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
exports.Participant = void 0;
// src/entity/User.ts
const typeorm_1 = require("typeorm");
let Participant = class Participant {
    constructor() {
        this.user_id = "";
        this.user_name = "";
        this.user_phone = "";
        this.birth_date = "";
        this.city = "";
        this.church = "";
        this.member_of_church = null;
        this.email = "";
        this.billFile = "";
        this.first_time = false;
        this.paid = false;
        this.payment_amount = 0;
        this.promo_code = "";
        this.promo_discount = 0;
        this.enter_date = "";
        this.payment_date = "";
        this.letter_date = "";
        this.participant_number = 0;
        this.created_at = "";
        // Блок оплаты — Конференция
        this.conference_amount = null;
        this.conference_payment_method = null;
        this.conference_status = null;
        // Блок оплаты — Банкет
        this.banquet_amount = null;
        this.banquet_payment_method = null;
        this.banquet_status = null;
        // Блок оплаты — Обеды
        this.lunch_amount = null;
        this.lunch_payment_method = null;
        this.lunch_status = null;
    }
};
exports.Participant = Participant;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Participant.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Participant.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "user_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "user_phone", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "birth_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "church", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "boolean", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "member_of_church", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "billFile", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Boolean)
], Participant.prototype, "first_time", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Boolean)
], Participant.prototype, "paid", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], Participant.prototype, "payment_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "promo_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, default: 0 }),
    __metadata("design:type", Number)
], Participant.prototype, "promo_discount", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "enter_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "payment_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "letter_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], Participant.prototype, "participant_number", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "real", nullable: true, default: 0 }),
    __metadata("design:type", Object)
], Participant.prototype, "conference_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "conference_payment_method", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "conference_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "real", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "banquet_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "banquet_payment_method", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "banquet_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "real", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "lunch_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "lunch_payment_method", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Participant.prototype, "lunch_status", void 0);
exports.Participant = Participant = __decorate([
    (0, typeorm_1.Entity)()
], Participant);
