import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
  JoinTable,
  Index,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity';

@Entity('users')
@Index(['email'], { unique: true })
@Index(['isActive'])
@Index(['createdAt'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, type: 'varchar' })
  firstName: string;

  @Column({ length: 100, type: 'varchar' })
  lastName: string;

  @Column({ unique: true, type: 'varchar' })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ length: 20, nullable: true, type: 'varchar' })
  phone: string;

  @Column({ default: true, type: 'boolean' })
  isActive: boolean;

  @Column({ default: false, type: 'boolean' })
  isSuperAdmin: boolean;

  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({
    name: 'user_roles',
    joinColumn: { 
      name: 'user_id', 
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { 
      name: 'role_id', 
      referencedColumnName: 'id',
    },
  })
  roles: Role[];

  @CreateDateColumn({ 
    name: 'created_at', 
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @UpdateDateColumn({ 
    name: 'updated_at', 
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;

  @DeleteDateColumn({ 
    name: 'deleted_at', 
    type: 'timestamp with time zone',
    nullable: true,
  })
  deletedAt: Date;

  @Column({ 
    name: 'last_login_at', 
    type: 'timestamp with time zone',
    nullable: true,
  })
  lastLoginAt: Date;

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}