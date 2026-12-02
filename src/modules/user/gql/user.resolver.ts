import userService, { UserService } from "../user.service"

export class UserResolver {
    private userService: UserService
    constructor(){
        this.userService = userService
    }
    welcome = (parent:unknown , args:{name:string} , ctx:any)=>{
        //authentication && authorization
        //validation
         return {name : args.name}
    }
}

export const userResolver = new UserResolver()