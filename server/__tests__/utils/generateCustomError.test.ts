import generateCustomError, {
  CustomError,
} from "../../utils/generateCustomError";

/** Returns what generateCustomError throws. */
const catchError = (message: string, statusCode: number): unknown => {
  try {
    return generateCustomError(message, statusCode);
  } catch (error) {
    return error;
  }
};

describe("generateCustomError", () => {
  it("should throw an error with the given message and statusCode", () => {
    const message = "Something went wrong";
    const statusCode = 400;

    const error = catchError(message, statusCode);
    expect(error).toBeInstanceOf(CustomError);
    expect(error).toMatchObject({ message, statusCode });
  });

  it("should work with different status codes", () => {
    const message = "Not Found";
    const statusCode = 404;

    const error = catchError(message, statusCode);
    expect(error).toBeInstanceOf(CustomError);
    expect(error).toMatchObject({ message, statusCode });
  });
});
