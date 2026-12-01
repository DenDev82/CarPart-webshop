import { config } from "../config.js";
 
export function adminAuth (req,res,next){
    if(config.adminKey && req.get('x-admin-key') === config.adminKey) return next();
    res.status(401).json({error: "unauthorized"})
}