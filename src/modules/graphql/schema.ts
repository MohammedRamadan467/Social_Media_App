import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { userGQLSchema } from "../user";
import { postGQLSchema } from "../post";

const query = new GraphQLObjectType({
      name:"Root_Schema_Query",
      description:"Optional text to descripe object ",
      fields:{
         ...userGQLSchema.registerQuery(),
        ...postGQLSchema.registerQuery()
      }
   })
   const mutation =  new GraphQLObjectType({
      name:"Root_Scema_Mutation",
      fields:{
         ...userGQLSchema.registerMutation(),
        ...postGQLSchema.registerMutation()
         
          
      }
   })

export const schema = new GraphQLSchema({query , mutation})