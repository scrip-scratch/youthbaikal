// src/entity/User.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity()
export class Participant {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  user_id: string = "";

  @Column({ nullable: true })
  user_name: string = "";

  @Column({ nullable: true })
  user_phone: string = "";

  @Column({ nullable: true })
  birth_date: string = "";

  @Column({ nullable: true })
  city: string = "";

  @Column({ nullable: true })
  church: string = "";

  @Column({ type: "boolean", nullable: true })
  member_of_church: boolean | null = null;

  @Column({ nullable: true })
  email: string = "";

  @Column({ nullable: true })
  billFile: string = "";

  @Column()
  first_time: boolean = false;

  @Column()
  paid: boolean = false;

  @Column({ default: 0 })
  payment_amount: number = 0;

  @Column({ nullable: true })
  promo_code: string = "";

  @Column({ nullable: true, default: 0 })
  promo_discount: number = 0;

  @Column({ nullable: true })
  enter_date: string = "";

  @Column({ nullable: true })
  payment_date: string = "";

  @Column({ nullable: true })
  letter_date: string = "";

  @Column({ nullable: true })
  participant_number: number = 0;

  @Column({ nullable: true })
  created_at: string = "";

  // Блок оплаты — Конференция
  @Column({ type: "real", nullable: true, default: 0 })
  conference_amount: number | null = null;

  @Column({ type: "text", nullable: true })
  conference_payment_method: string | null = null;

  @Column({ type: "text", nullable: true })
  conference_status: string | null = null;

  // Блок оплаты — Банкет
  @Column({ type: "real", nullable: true })
  banquet_amount: number | null = null;

  @Column({ type: "text", nullable: true })
  banquet_payment_method: string | null = null;

  @Column({ type: "text", nullable: true })
  banquet_status: string | null = null;

  // Блок оплаты — Обеды
  @Column({ type: "real", nullable: true })
  lunch_amount: number | null = null;

  @Column({ type: "text", nullable: true })
  lunch_payment_method: string | null = null;

  @Column({ type: "text", nullable: true })
  lunch_status: string | null = null;
}
