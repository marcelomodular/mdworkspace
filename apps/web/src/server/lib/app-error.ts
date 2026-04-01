export class AppError extends Error {
  readonly safeMessage: string;

  constructor(message: string, safeMessage: string) {
    super(message);
    this.name = new.target.name;
    this.safeMessage = safeMessage;
  }
}

export class AuthenticationError extends AppError {
  constructor(
    message = "Authentication required.",
    safeMessage = "Você precisa entrar para continuar.",
  ) {
    super(message, safeMessage);
  }
}

export class AuthorizationError extends AppError {
  constructor(
    message = "Access denied.",
    safeMessage = "Você não tem acesso a esse recurso.",
  ) {
    super(message, safeMessage);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid input.", safeMessage = "Os dados informados são inválidos.") {
    super(message, safeMessage);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict.", safeMessage = "Já existe um recurso com esses dados.") {
    super(message, safeMessage);
  }
}

export class NotFoundError extends AppError {
  constructor(
    message = "Resource not found.",
    safeMessage = "O recurso solicitado não foi encontrado.",
  ) {
    super(message, safeMessage);
  }
}

export function getUserFacingErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError) {
    return error.safeMessage;
  }

  return fallback;
}
