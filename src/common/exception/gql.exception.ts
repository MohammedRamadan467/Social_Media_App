import { GraphQLError } from "graphql";
import { ApplicationException } from "./error.exception";

export const toGQLError = (error:ApplicationException)=>{
    throw new GraphQLError(error.message,{
        extensions:{
            status:error.status,
            stack:error.stack,
            cause:error.cause
        }
    })
}