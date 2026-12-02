import { NextFunction, Request, Response, Router } from "express";
import { authentication } from "../../middleware/authentication.middleware";
import { responseFormatter, validation } from "../../middleware";
import { INotification, IResponse } from "../../common/interface";
import notificationService from "./notification.service";
import { deleteNotificationtDto, updateNotificationtDto } from "./dto/notification.dto";
import * as validators from './notification.validation'
import { deleteCommenttDto } from "../comment/dto/comment.dto";

const router = Router();


// READ ALL
router.get(
    "/",
    authentication(),
    responseFormatter(async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<IResponse<any>> => {

        const data = await notificationService.list(req.user);

        return {
            data
        }
    })
)


// MARK ONE AS SEEN
router.patch(
    "/:notificationId/seen",
    authentication(),
    validation(validators.updateNotification),
    responseFormatter(async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<IResponse<INotification>> => {

        const notification = await notificationService.markAsSeen( req.validate.params as updateNotificationtDto['params'], req.user )

        return {
            data: notification as unknown as INotification
        }
    })
)


// MARK ALL AS SEEN
router.patch(
    "/seen-all",
    authentication(),
    responseFormatter(async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<IResponse<any>> => {

        const result = await notificationService.markAllAsSeen(req.user);

        return {
            data: result
        }
    })
)


// DELETE
router.delete(
    "/:notificationId",
    authentication(),
    validation(validators.deleteNotification),
    responseFormatter(async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<IResponse<any>> => {

        const notification = await notificationService.deleteNotification( req.validate.params as deleteNotificationtDto['params'], req.user )

        return {
            data: notification
        }
    })
)

export default router;