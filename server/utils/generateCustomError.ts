export class CustomError extends Error {
  public statusCode: number;
  /** Lets the client tell this error from others with the same status. */
  public code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.name = "CustomError";
    this.statusCode = statusCode;
    this.code = code;

    Object.setPrototypeOf(this, CustomError.prototype);
  }
}

export default function generateCustomError(
  message: string,
  statusCode: number,
  code?: string,
): never {
  throw new CustomError(message, statusCode, code);
}
