import { NextFunction, Request, Response, Router } from "express";
import { authentication } from "../../middleware/authentication.middleware";
import * as validators from './post.validation'
import { responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { IPaginate, IPost, IResponse } from "../../common/interface";
import { fileValidation, localFielupload } from "../../common/utlis/multer";
import { StorageApproachEnum } from "../../common/enum";
import { IFile } from "../../common/types";
import { ListDto, ReactDto, updatePostDto } from "./dto/post.dto";
import { postService } from "./post.service";


const router = Router();

router.get("/",
    authentication(),
    validation(validators.list),
    responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPaginate<IPost>>> => {    
        const data = await postService.list(req.validate.query as ListDto['query'] , req.user)
        return {  status : 200 , data }
    })
)


router.post("/",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFielupload({}).array("attachment", 3),
        validation: fileValidation.image
    }),
    validation(validators.createPost),
    responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {    
        const post = await postService.create(req.validate.body , req.user , req.files as IFile[])
        return {  data : post as unknown as IPost}
    })
)


router.patch("/:postId",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFielupload({}).array("attachment", 3),
        validation: fileValidation.image
    }),
    validation(validators.updatePost),
    responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {    
        const post = await postService.update(req.params as updatePostDto['params'], req.validate.body , req.user , req.files as IFile[])
        return {  data : post as unknown as IPost}
    })
)

router.patch("/:postId/react",
    authentication(),
    validation(validators.react),
    responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {    
        const post = await postService.react(req.params as ReactDto['params'] ,  req.user , req.validate.body)
        return {  data : post as unknown as IPost}
    })
)


// router.get("/:postId", authentication(),validation(validators.GetPostById), responseFormatter(
//     async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
//         const data = await postService.getPost(req.validate.params.postId , req.user)
//         return { status: 200, data  }

//     }
// ))

// router.patch("/:postId",
//      authentication(),
//     uploadMiddleware({
//         multerMiddleware: localFielupload({
//             storageApproach: StorageApproachEnum.MEMORY
//         }).array("attachment" , 3),
//         customPath: "Post",
//         validation: fileValidation.image,
//         isRequired:false
//     }),
//     validation(validators.UpdatePost), responseFormatter(
//     async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
//         const data = await postService.updatePost(
//             req.validate.params.postId,
//             {
//             ...req.validate.body,                     
//             attachments: Array.isArray(req.files)? req.files.map(file => file.path) : []
//         } ,
//             req.user
//         )
//         return { status: 200, data  }

//     }
// ))



// router.delete("/:postId", authentication(),validation(validators.GetPostById), responseFormatter(
//     async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
//         const data = await postService.deletePost(req.validate.params.postId , req.user)
//         return { status: 200, data  }

//     }
// ))




export default router;
