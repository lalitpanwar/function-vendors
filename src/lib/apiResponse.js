/**
 * -------------------------
 * Success Response
 * -------------------------
 */

export function successResponse(message = "Success", data = null) {
  return {
    success: true,
    message,
    data,
  };
}

/**
 * -------------------------
 * Error Response
 * -------------------------
 */

export function errorResponse(message = "Something went wrong.", errors = {}) {
  return {
    success: false,
    message,
    errors,
  };
}



/**
 * -------------------------
 * Validation Response
 * -------------------------
 */

export function validationResponse(errors){
return {
    success: false,
    message: "Validation Failed.",
    errors,
}
}


/**
 * -------------------------
 * Unauthorize Response
 * -------------------------
 */

export function unauthorizedResponse(
  message = "Unauthorized."
) {
  return {
    success: false,
    message,
  };
}