import { GraphQLObjectType, GraphQLString } from "graphql";
import { name } from "nodemailer/lib/package-info.js";

export const sayHiType = new GraphQLObjectType({
    name:"SayHiResponse",
    fields:{
        name:{type:GraphQLString}
    }
})