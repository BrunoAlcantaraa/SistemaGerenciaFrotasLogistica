import { IsNotEmpty, IsString } from 'class-validator';
import { EmailField } from '../../users/dto/user-fields.js';

export class LoginDto {
  /** Mesma regra do cadastro: espaços nas pontas não reprovam um e-mail válido. */
  @EmailField()
  email: string;

  @IsString({ message: 'A senha deve ser um texto' })
  @IsNotEmpty({ message: 'A senha é obrigatória' })
  password: string;
}
