import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RoleResponseDto } from './dto/role-response.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionsRepository: Repository<Permission>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<RoleResponseDto> {
    // Check if role exists
    const existingRole = await this.rolesRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existingRole) {
      throw new BadRequestException('Role with this name already exists');
    }

    // Create role
    const role = this.rolesRepository.create(createRoleDto);

    // Assign permissions if provided
    if (createRoleDto.permissionIds && createRoleDto.permissionIds.length > 0) {
      const permissions = await this.permissionsRepository.findByIds(
        createRoleDto.permissionIds,
      );
      role.permissions = permissions;
    }

    await this.rolesRepository.save(role);
    return this.mapToResponseDto(role);
  }

  async findAll() {
    const roles = await this.rolesRepository.find({
      relations: ['permissions'],
    });

    return roles.map(role => this.mapToResponseDto(role));
  }

  async findOne(id: string): Promise<RoleResponseDto> {
    const role = await this.rolesRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    return this.mapToResponseDto(role);
  }

  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<RoleResponseDto> {
    const role = await this.rolesRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    // If updating permissions
    if (updateRoleDto.permissionIds) {
      const permissions = await this.permissionsRepository.findByIds(
        updateRoleDto.permissionIds,
      );
      role.permissions = permissions;
      delete updateRoleDto.permissionIds;
    }

    // Update other fields
    Object.assign(role, updateRoleDto);
    await this.rolesRepository.save(role);

    return this.mapToResponseDto(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.rolesRepository.findOne({ where: { id } });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    await this.rolesRepository.softDelete(id);
  }

  async assignPermissions(roleId: string, permissionIds: string[]): Promise<RoleResponseDto> {
    const role = await this.rolesRepository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    const permissions = await this.permissionsRepository.findByIds(permissionIds);
    role.permissions = permissions;
    await this.rolesRepository.save(role);

    return this.mapToResponseDto(role);
  }

  private mapToResponseDto(role: Role): RoleResponseDto {
    return role as RoleResponseDto;
  }
}