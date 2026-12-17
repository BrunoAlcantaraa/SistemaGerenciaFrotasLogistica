import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../../common/types/user-role.js';
import {
  USER_EMAIL_MAX_LENGTH,
  USER_NAME_MAX_LENGTH,
  USER_PHONE_MAX_LENGTH,
} from '../dto/user-constraints.js';

/** Índice único do e-mail; os services o reconhecem para responder 409. */
export const USER_EMAIL_UNIQUE_INDEX = 'uq_users_email';

@Entity('users')
@Index(USER_EMAIL_UNIQUE_INDEX, ['email'], { unique: true })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: USER_NAME_MAX_LENGTH })
  name: string;

  @Column({ length: USER_EMAIL_MAX_LENGTH })
  email: string;

  @Column({ name: 'password_hash', select: false })
  passwordHash: string;

  @Column({ type: 'enum', enum: UserRole, enumName: 'user_role' })
  role: UserRole;

  /** Conta desativada: não loga e tokens já emitidos deixam de valer. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  /** Só dígitos: DDD + número. */
  @Column({ type: 'varchar', length: USER_PHONE_MAX_LENGTH, nullable: true })
  phone: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

export type NewUser = Pick<User, 'name' | 'email' | 'passwordHash' | 'role' | 'phone'>;
/** Campo ausente mantém o valor atual. */
export type UserChanges = Partial<Pick<User, 'name' | 'role' | 'isActive' | 'phone'>>;
