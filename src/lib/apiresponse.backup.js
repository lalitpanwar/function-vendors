import { NextResponse } from "next/server"



export const apiResponse = (msg, status = 200, extra = {}) => {

  return NextResponse.json({
    message: msg,
    success: status >=200 && status < 300, //return true
    ...extra  
  }, { status })
}

//Success Response
export const apiSuccess = (msg, status, data = {}) => {
  const dataPayload = data && Object.keys(data).length > 0 ? { data } : {}
    return apiResponse( msg, status, dataPayload )
}

//Validation Error 
export const apiValidationError = (msg ="Validation Failed", status = 400, errors = {}) => {
    const errorsPayload = errors && Object.keys(errors).length > 0 ? { errors } : {}
    return apiResponse(msg, status, errorsPayload )
}

//Error Response
export const apiError = (msg = "Something Went Wrong", status = 500, extra = {} ) => {
  const cleanedExtra = extra && Object.keys(extra).length > 0 ? { errors: extra }: {};
  return apiResponse(msg, status, cleanedExtra)
}

//Not Found
export const apiNotFound = (msg = "Not Found", status = 404) => {
    return apiResponse(msg, status)
}