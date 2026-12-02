"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNotification = exports.updateNotification = exports.GetNotifications = void 0;
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utlis/validation.js");
const GetNotifications = (lang) => {
    return zod_1.z.object({
        query: zod_1.z.strictObject({
            page: zod_1.z.coerce.number().min(1).optional(),
            limit: zod_1.z.coerce.number().min(1).max(100).optional()
        }).optional()
    });
};
exports.GetNotifications = GetNotifications;
const updateNotification = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            notificationId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.updateNotification = updateNotification;
const deleteNotification = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            notificationId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.deleteNotification = deleteNotification;
