import { z } from "zod";
import { LanguageEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utlis/validation.js";


export const GetNotifications = (lang: LanguageEnum) => {
    return z.object({
        query: z.strictObject({
            page: z.coerce.number().min(1).optional(),
            limit: z.coerce.number().min(1).max(100).optional()
        }).optional()
    })
}


export const updateNotification = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            notificationId: generalValidationFields.id(lang)
        })
    })
}


export const deleteNotification = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            notificationId: generalValidationFields.id(lang)
        })
    })
}