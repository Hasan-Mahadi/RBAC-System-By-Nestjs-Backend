import { User } from '../../users/entities/user.entity';

export class AuthResponseDto {
  user: Partial<User>;
  access_token: string;
  refresh_token: string;
}