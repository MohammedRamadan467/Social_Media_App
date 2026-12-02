import { randomUUID } from "node:crypto"
import { BadRequestException, ForbiddenException, NotAllowedException, NotFoundException } from "../../common/exception"
import { IComment, IPaginate, IUser } from "../../common/interface"
import { commentRepository, CommentRepository, postRepository, PostRepository, UserRepository, userRepository } from "../../common/repository"
import { IFile } from "../../common/types"
import { toObjectId } from "../../common/utlis"
import { HUser } from "../../DB/model"
import { CreatePostDto } from "../post/dto/post.dto"
import { CreateCommenttDto, deleteCommenttDto, GetCommenttDto, ListDto, ReactDto, ReplyCommenttDto, updateCommenttDto } from "./dto/comment.dto"
import { cloudService, CloudService } from "../../common/service"
import { PrivacyEnum } from "../../common/enum"
import { postService, PostService } from "../post"



class CommentService {
  private readonly commentRepository: CommentRepository
  private readonly postRepository:PostRepository
  private readonly userRepository: UserRepository
  private readonly postService : PostService
  private readonly cloudService: CloudService


  constructor() {
    this.commentRepository = commentRepository
    this.postRepository = postRepository
    this.userRepository = userRepository
    this.postService = postService
    this.cloudService = cloudService


    
  }



// async react({commentId}:ReactDto['params'], user:HUser , {reaction}:ReactDto['body']){
//   const comment = await this.commentRepository.findOneAndUpdate({
//             filter: {
//                 _id: commentId,
//                 ...this.getPrivacy(user)
//             },
//             update: [
//                 {
//                     $set: {
//                         reactions: {
//                             $let: {
//                                 vars: {
//                                     userReactions: {
//                                         $filter: {
//                                             input: "$reactions",
//                                             as: "item",
//                                             cond: {
//                                                 $eq: ["$$item.createdBy", user._id]
//                                             }
//                                         }
//                                     }
//                                 },

//                                 in: {
//                                     //check if already exist
//                                     $cond: [
//                                         { $gt: [{ $size: "$$userReactions" }, 0] },
//                                         //if exist 
//                                         {
//                                             $cond: [
//                                                 {
//                                                     $eq: [
//                                                         { $first: "$$userReactions.reaction" },
//                                                         reaction
//                                                     ]
//                                                 },

//                                                 //if same reaction remove 
//                                                 {
//                                                     $filter: {
//                                                         input: "$reactions",
//                                                         as: "item",
//                                                         cond: { $ne: ["$$item.createdBy", user._id] }
//                                                     }
//                                                 },

//                                                 //else change reaction
//                                                 {
//                                                     $map: {
//                                                         input: "$reactions",
//                                                         as: "item",
//                                                         in: {
//                                                             $cond: [
//                                                                 {
//                                                                     $eq: ["$$item.createdBy", user._id],
//                                                                 },
//                                                                 {
//                                                                     $mergeObjects: [

//                                                                         "$$item",
//                                                                         {
//                                                                             reaction,
//                                                                             updatedAt: "$$NOW"
//                                                                         }

//                                                                     ],
//                                                                 },
//                                                                 "$$item"

//                                                             ]
//                                                         }
//                                                     }

//                                                 }
//                                             ]

//                                         },
//                                         //else not
//                                         {
//                                             $concatArrays: [
//                                                 "$reactions",
//                                                 [{
//                                                     createdBy: user._id,
//                                                     reaction,
//                                                     createdAt: "$$NOW",
//                                                     updatedAt: "$$NOW"
//                                                 }]
//                                             ]
//                                         }
//                                     ],


//                                 }
//                             }
//                         }
//                     }
//                 }
//             ]
//         })

//         return comment?.toJSON()
 
// }





// async list({page , limit , search}: ListDto['query'], user: HUser):Promise<IPaginate<IComment>> {

//      return await this.commentRepository.paginate({
//       filter:{
//         ...this.getPrivacy(user)
//       },
//       page,
//       limit
//      })
//   }


  async create({ postId, content , mentions}: CreateCommenttDto['body'], user: HUser , files:IFile[] = []) {
  const post  = await this.postService.getPost(postId , user)

  if(mentions?.length && (await this.userRepository.find({filter:{_id:{$in: mentions}}})).length != mentions?.length ){
   throw new NotFoundException("Some of mentioned account not exist")
  }
  const assetId = randomUUID()
  const comment = await this.commentRepository.createOne({
    data:{
      assetId,
      postId,
      content,
      attachments: await this.cloudService.uploadAssets({files , path:`Post/${post.assetId}/Comment/${assetId}`}),
      createdBy:user._id,
      mentions
    }
  })
  return comment.toJSON()


  }



  async reply({commentId , postId, content , mentions}: ReplyCommenttDto['body'], user: HUser , files:IFile[] = []) {
  const parentComment = await this.commentRepository.findOne({
    filter:{
      _id: commentId
    },
    options:{
      populate:[{path:"postId" , match:{...this.postService.getPrivacy(user)}}]
    }
  })
  if(!parentComment?.postId){
    throw new NotFoundException("Fail to find matching comment")
  }
  

  if(mentions?.length && (await this.userRepository.find({filter:{_id:{$in: mentions}}})).length != mentions?.length ){
   throw new NotFoundException("Some of mentioned account not exist")
  }
  const assetId = randomUUID()
  const comment = await this.commentRepository.createOne({
    data:{
      assetId,
      commentId,
      postId,
      content,
      attachments: await this.cloudService.uploadAssets({files , path:`Post/${postId.toString()}/Comment/${parentComment.assetId}`}),
      createdBy:user._id,
      mentions
    }
  })
  return comment.toJSON()


  }


  async updateComment( {content} :{content:string} ,{commentId}:updateCommenttDto['params'] , user: IUser) {


    const commentExist = await this.commentRepository.findOne({
      filter: {
        _id: commentId
      }
    })
 
    if(!commentExist) throw new NotFoundException("Comment not found")
    if(commentExist.createdBy.toString() !== user._id.toString()) throw new NotAllowedException("you cannot update this comment")

    const comment = await this.commentRepository.findOneAndUpdate({
      filter:{
          _id: commentId

      },
      update:{
        content
      }
    })

  

    return comment;

  }





async getComments({postId}: GetCommenttDto['params']) {

    const comments = await this.commentRepository.find({
        filter: {
            postId,
            parentId: null
        }
    })

    const commentsWithReplies = await Promise.all(
        comments.map(async (comment) => {

            const replies = await this.commentRepository.find({
                filter: {
                    parentId: comment._id
                }
            })

            return {
                ...comment.toObject(),
                replies
            }
        })
    )

    return commentsWithReplies
}



async deleteComment(
    {commentId}: deleteCommenttDto['params'],
    user: IUser
) {

    const commentExist = await this.commentRepository.findOne({
        filter: {
            _id: commentId
        }
    })

    if(!commentExist)
        throw new NotFoundException("Comment not found")


    const postExist = await this.postRepository.findOne({
        filter: {
            _id: commentExist.postId
        }
    })

    if(!postExist)
        throw new NotFoundException("Post not found")


    if(
        commentExist.createdBy.toString() !== user._id.toString() &&
        postExist.createdBy.toString() !== user._id.toString()
    ) {
        throw new NotAllowedException("you cannot delete this comment")
    }


    await this.commentRepository.deleteMany({
        filter: {
            commentId: commentId
        }
    })


    return await this.commentRepository.deleteOne({
        filter: {
            _id: commentId
        }
    })
}



 }



//   async getAllPost(user: IUser) {

//     const posts = await this.postRepository.find({
//       filter: {
//         userId: user._id
//       }
//     })


//     return posts;

//   }
//  }



export default new CommentService()