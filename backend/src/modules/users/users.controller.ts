import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** Declarada antes de `:id` para que "me" não seja lido como id. */
  @Get('me')
  async findMe(@CurrentUser() user: AuthUser): Promise<UserResponseDto> {
    return new UserResponseDto(await this.usersService.findById(user.id));
  }

  @Get()
  @Roles([UserRole.Admin])
  async findAll(@Query() query: QueryUsersDto): Promise<UserResponseDto[]> {
    const users = await this.usersService.findAll(query);
    return users.map((user) => new UserResponseDto(user));
  }

  @Post()
  @Roles([UserRole.Admin])
  async create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
    return new UserResponseDto(await this.usersService.create(dto));
  }

  @Patch(':id')
  @Roles([UserRole.Admin])
  async update(
    @CurrentUser() actor: AuthUser,
    @IdParam() id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return new UserResponseDto(await this.usersService.update(actor, id, dto));
  }
}
