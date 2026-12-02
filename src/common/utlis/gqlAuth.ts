import { Request } from "express";
import { tokenTypeEnum } from "../enum";
import { bearerAuth } from "../../middleware/authentication.middleware";
import { HUser } from "../../DB/model";
import { JwtPayloadType } from "../security";


export const getGQLAuthenticationCredentials = async ( ctx:any ):Promise<{user:HUser , payload:JwtPayloadType}>=>{

        const {user , payload} = ctx.req.raw
        return {user , payload};
        
}

export const GQLAuthentication = async ({ctx , tokenType = tokenTypeEnum.ACCESS} : {ctx:any , tokenType?:tokenTypeEnum}):Promise<{user:HUser , payload:JwtPayloadType}>=>{

        await bearerAuth({req:ctx.req})
        const {user , payload} = ctx.req
        return {user , payload};
        
}