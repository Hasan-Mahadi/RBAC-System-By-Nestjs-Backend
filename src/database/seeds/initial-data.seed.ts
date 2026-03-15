import { DataSource } from 'typeorm';
import { Role } from '../../modules/roles/entities/role.entity';
import { Permission } from '../../modules/permissions/entities/permission.entity';
import { User } from '../../modules/users/entities/user.entity';
import { BcryptUtil } from '../../common/utils/bcrypt.util';

export async function seedInitialData(dataSource: DataSource) {
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const permissionRepository = queryRunner.manager.getRepository(Permission);
    const roleRepository = queryRunner.manager.getRepository(Role);
    const userRepository = queryRunner.manager.getRepository(User);

    // Create permissions
    const permissions = [
      // Users
      { name: 'users:create', resource: 'users', action: 'create', description: 'Create users' },
      { name: 'users:read', resource: 'users', action: 'read', description: 'Read users' },
      { name: 'users:update', resource: 'users', action: 'update', description: 'Update users' },
      { name: 'users:delete', resource: 'users', action: 'delete', description: 'Delete users' },
      { name: 'users:manage', resource: 'users', action: 'manage', description: 'Manage users' },
      { name: 'users:manage-roles', resource: 'users', action: 'manage-roles', description: 'Manage user roles' },
      
      // Roles
      { name: 'roles:create', resource: 'roles', action: 'create', description: 'Create roles' },
      { name: 'roles:read', resource: 'roles', action: 'read', description: 'Read roles' },
      { name: 'roles:update', resource: 'roles', action: 'update', description: 'Update roles' },
      { name: 'roles:delete', resource: 'roles', action: 'delete', description: 'Delete roles' },
      { name: 'roles:manage-permissions', resource: 'roles', action: 'manage-permissions', description: 'Manage role permissions' },
      
      // Permissions
      { name: 'permissions:create', resource: 'permissions', action: 'create', description: 'Create permissions' },
      { name: 'permissions:read', resource: 'permissions', action: 'read', description: 'Read permissions' },
      { name: 'permissions:update', resource: 'permissions', action: 'update', description: 'Update permissions' },
      { name: 'permissions:delete', resource: 'permissions', action: 'delete', description: 'Delete permissions' },
    ];

    const savedPermissions = await permissionRepository.save(permissions);

    // Create admin role with all permissions
    const adminRole = roleRepository.create({
      name: 'admin',
      description: 'Administrator with full access',
      permissions: savedPermissions,
    });

    await roleRepository.save(adminRole);

    // Create user role with basic permissions
    const userPermissions = savedPermissions.filter(p => 
      ['users:read', 'users:update'].includes(p.name)
    );

    const userRole = roleRepository.create({
      name: 'user',
      description: 'Regular user',
      permissions: userPermissions,
    });

    await roleRepository.save(userRole);

    // Create manager role
    const managerPermissions = savedPermissions.filter(p => 
      ['users:read', 'users:update', 'roles:read'].includes(p.name)
    );

    const managerRole = roleRepository.create({
      name: 'manager',
      description: 'Manager with team management capabilities',
      permissions: managerPermissions,
    });

    await roleRepository.save(managerRole);

    // Create admin user
    const adminPassword = await BcryptUtil.hashPassword('Admin@123');
    const adminUser = userRepository.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@example.com',
      password: adminPassword,
      isSuperAdmin: true,
      isActive: true,
      roles: [adminRole],
    });

    await userRepository.save(adminUser);

    // Create manager user
    const managerPassword = await BcryptUtil.hashPassword('Manager@123');
    const managerUser = userRepository.create({
      firstName: 'John',
      lastName: 'Manager',
      email: 'manager@example.com',
      password: managerPassword,
      isSuperAdmin: false,
      isActive: true,
      roles: [managerRole],
    });

    await userRepository.save(managerUser);

    // Create regular user
    const userPassword = await BcryptUtil.hashPassword('User@123');
    const regularUser = userRepository.create({
      firstName: 'Jane',
      lastName: 'User',
      email: 'user@example.com',
      password: userPassword,
      isSuperAdmin: false,
      isActive: true,
      roles: [userRole],
    });

    await userRepository.save(regularUser);

    await queryRunner.commitTransaction();
    console.log('Seed data created successfully');
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('Error seeding data:', error);
    throw error;
  } finally {
    await queryRunner.release();
  }
}