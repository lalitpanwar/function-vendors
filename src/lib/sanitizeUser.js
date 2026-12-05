export function sanitizeUser(user){
    const {password, ...safeUserData } = user;
 return safeUserData;
}