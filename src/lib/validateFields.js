// use if not using zod validation

export function validateFields(fields){
    let errors = {};

    for( const [key, value] of Object.entries(fields)){

        if(value === null || value === undefined || value === ""
            || (typeof value === "number" && Number.isNaN(value))
        ){
      errors[key] =     `${key} is required` ;
    }
}

return {
    isValid : Object.keys(errors).length === 0,
    errors,
}
}