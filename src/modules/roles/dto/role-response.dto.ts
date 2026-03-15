import { Permission } from '../../permissions/entities/permission.entity';

export class RoleResponseDto {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
}