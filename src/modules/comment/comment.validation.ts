import {z} from "zod";
import { LanguageEnum, PrivacyEnum, ReactionEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utlis/validation.js";
import { search } from "../user/user.validation";


export const react = (lang:LanguageEnum)=>{
     return z.object({
    params:z.strictObject({
        commentId:generalValidationFields.id(lang)
    }),
    body:z.strictObject({
        reaction:z.enum(ReactionEnum).default(ReactionEnum.LIKE)
    }),


})
}


export const list = (lang:LanguageEnum)=>{
     return z.object({
    query:z.strictObject({
        page:z.coerce.number().min(1),
        limit:z.coerce.number().min(1),
        search:z.string().optional()
    

    }),


})
}

export const createComment = (lang:LanguageEnum)=>{
     return z.object({
    body:z.strictObject({
        postId:generalValidationFields.id(lang),
        mentions:z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
        content:z.string().min(5).max(500000).optional(),


    }),
    files: z.array(generalValidationFields.file(lang).optional()).max(3).optional()


}).superRefine((data , ctx) => {
    if (!data.body.content && !data.files?.length){
        ctx.addIssue({
            code:"custom",
            path:['content'],
            message:'content is required'
        })
    }


    if (data.body.mentions?.length){
        data.body.mentions = [...new Set(data.body.mentions)]
    }
  }

)
}  


export const replyComment = (lang:LanguageEnum)=>{
     return z.object({
    body:z.strictObject({
        postId:generalValidationFields.id(lang),
        commentId:generalValidationFields.id(lang),
        mentions:z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
        content:z.string().min(5).max(500000).optional(),


    }),
    files: z.array(generalValidationFields.file(lang).optional()).max(3).optional()


}).superRefine((data , ctx) => {
    if (!data.body.content && !data.files?.length){
        ctx.addIssue({
            code:"custom",
            path:['content'],
            message:'content is required'
        })
    }


    if (data.body.mentions?.length){
        data.body.mentions = [...new Set(data.body.mentions)]
    }
  }

)
} 


export const updateComment = (lang:LanguageEnum)=>{
     return z.object({
    params:z.strictObject({
        commentId:generalValidationFields.id(lang)
    }),
    body:z.strictObject({
        removeAttachments:z.array(z.string()).min(1).optional(),
        removeMentions:z.array(generalValidationFields.id(lang)).min(1).optional(),
        mentions:z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
        allowShare:z.stringbool({truthy:['true'] , falsy:['false']}).optional(),
        content:z.string().min(5).max(500000).optional(),
        privacy:z.coerce.number().pipe(z.union([
            z.literal(PrivacyEnum.FRIENDS) ,
            z.literal(PrivacyEnum.PUBLIC) ,
            z.literal(PrivacyEnum.ONLY_MY)
        ])).optional()

    }),
    files: z.array(generalValidationFields.file(lang).optional()).max(3).optional()


}).superRefine((data , ctx) => {

    if (data.body.mentions?.length){
        data.body.mentions = [...new Set(data.body.mentions)]
    }

    if (data.body.removeMentions?.length){
        data.body.removeMentions = [...new Set(data.body.removeMentions)]
    }


    if (data.body.removeAttachments?.length){
        data.body.removeAttachments = [...new Set(data.body.removeAttachments)]
    }


  }

)
}

export const GetCommentsWithReplies = (lang:LanguageEnum)=>{
     return z.object({
    params:z.strictObject({
        postId: generalValidationFields.id(lang),
    })
})
}  

export const deleteComment = (lang:LanguageEnum)=>{
     return z.object({
    params:z.strictObject({
        commentId: generalValidationFields.id(lang),
    })
})
}  

export const UpdatePost = (lang:LanguageEnum)=>{
     return z.object({
    params:z.strictObject({
        commentId: generalValidationFields.id(lang),
    }),
     body:z.strictObject({
        content: generalValidationFields.content(lang),
    }),
    files: z.array(generalValidationFields.file(lang)).max(3).optional()

})
}  

