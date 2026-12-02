import { RoleEnum } from "../../../common/enum";
import { getGQLAuthenticationCredentials, GQLAuthentication } from "../../../common/utlis";
import { GQLvalidation } from "../../../middleware";
import { bearerAuth, GQLauthorization } from "../../../middleware/authentication.middleware";
import { postService, PostService } from "../post.service"
import * as validators from '../post.validation'

export class PostResolver {
    private postService : PostService
    constructor(){
        this.postService = postService
    }

    getPost = async (parent:unknown , args:{postId:string} , ctx:any)=>{
    const validationResult = await GQLvalidation<{postId : string}>(validators.getPost , args , ctx)
    const {payload , user} = await getGQLAuthenticationCredentials(ctx)  
    await GQLauthorization(RoleEnum.USER , user)      
        // const {user , payload} = await GQLAuthentication({ctx})
        return await this.postService.getPost( validationResult.postId ,user)
    }
}

export const postResolver = new PostResolver()