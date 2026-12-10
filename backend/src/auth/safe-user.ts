import { User } from './entities/user.entity';

/** Quita los campos que nunca deben salir del servidor. */
export function toSafeUser(user: User): User {
  const {
    password,
    passwordResetToken,
    passwordResetExpires,
    emailVerificationToken,
    emailVerificationExpires,
    ...safe
  } = user;
  return safe as User;
}
