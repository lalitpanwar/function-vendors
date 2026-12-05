export function getValidationErrors(error){
    return Object.fromEntries(
        Object.entries(error.flatten().fieldErrors).map(
            ([key, value]) => [key, value?.[0] ?? ""]
        )
    );
}