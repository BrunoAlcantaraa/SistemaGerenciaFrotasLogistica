import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BcryptPasswordHasher, PasswordHasher } from '../auth/password-hasher.js';
import { User } from './entities/user.entity.js';
import { UsersController } from './users.controller.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  // O hash de senha é provido aqui porque é o UsersService que cria contas; o AuthModule (login)
  // e o DriversModule (cadastro de motorista) o recebem pelo export.
  providers: [
    UsersService,
    UsersRepository,
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
  ],
  exports: [UsersService, PasswordHasher],
})
export class UsersModule {}
