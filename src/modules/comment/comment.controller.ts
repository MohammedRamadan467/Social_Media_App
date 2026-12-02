import { NextFunction, Request, Response, Router } from "express";
import { authentication } from "../../middleware/authentication.middleware";
import { responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { fileValidation, localFielupload } from "../../common/utlis/multer";
import * as validators from './comment.validation'
import commentService from "./comment.service";
import { IComment, IPaginate, IResponse } from "../../common/interface";
import { deleteCommenttDto, GetCommenttDto, ListDto, ReactDto, updateCommenttDto} from "./dto/comment.dto";
import { IFile } from "../../common/types";


const router = Router();

// router.get("/",
//     authentication(),
//     validation(validators.list),
//     responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPaginate<IComment>>> => {    
//         const data = await commentService.list(req.validate.query as ListDto['query'] , req.user)
//         return {  status : 200 , data }
//     })
// )


router.post("/",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFielupload({}).array("attachment", 3),
        validation: fileValidation.image,
        isRequired:false
    }),
    validation(validators.createComment),
    responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IComment>> => {    
        const post = await commentService.create(req.validate.body , req.user , req.files as IFile[])
        return {  data : post as unknown as IComment}
    })
)

router.post("/reply",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFielupload({}).array("attachment", 3),
        validation: fileValidation.image,
        isRequired:false
    }),
    validation(validators.replyComment),
    responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IComment>> => {    
        const post = await commentService.reply(req.validate.body , req.user , req.files as IFile[])
        return {  data : post as unknown as IComment}
    })
)

router.patch("/:commentId", authentication(), validation(validators.updateComment),
responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IComment>> => {    
        const comment = await commentService.updateComment(req.validate.body , req.validate.params as updateCommenttDto['params'] , req.user )
        return {  data : comment as unknown as IComment}
    })
)

router.get("/:postId", authentication(), validation(validators.GetCommentsWithReplies),
responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IComment>> => {    
        const comment = await commentService.getComments( req.validate.params as GetCommenttDto['params']  )
        return {  data : comment as unknown as IComment}
    })
)


router.delete("/:commentId", authentication(), validation(validators.deleteComment),
responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IComment>> => {    
        const comment = await commentService.deleteComment( req.validate.params as deleteCommenttDto['params'] , req.user  )
        return {  data : comment as unknown as IComment}
    })
)





export default router;
