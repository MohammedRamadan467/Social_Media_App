import { GraphQLString } from "graphql";
import * as UserGQLTypes from "./user.types.gql"
import * as UserGQLArgs from "./user.args.gql"
import { userResolver } from "./user.resolver";
import { getGQLAuthenticationCredentials } from "../../../common/utlis";
export class UserGQLSchema {
    constructor(){}
    
    registerQuery(){
        return {
            sayHi:{
                type:GraphQLString,
                args:{name:{type:GraphQLString}},
                resolve:async (parent:unknown , args:{name:string} , ctx:any)=>{
                    const {user} = await getGQLAuthenticationCredentials(ctx)
                    console.log({user});
                    
                    return args.name
                }
            },
            sayHi2:{
                type:GraphQLString,
                args:{name:{type:GraphQLString}},
                resolve:(parent:unknown , args:{name:string})=>{
                    return args.name
                }
            }
        }
    }

    registerMutation(){
        return {
            welcome:{
                type:UserGQLTypes.sayHiType,
                args:UserGQLArgs.sayHi,
                resolve: userResolver.welcome
            }
        }
    }
}

export const userGQLSchema = new UserGQLSchema()