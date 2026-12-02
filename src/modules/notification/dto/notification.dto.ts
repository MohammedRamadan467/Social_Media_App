import z from "zod";

import {
    deleteNotification,
    GetNotifications,
    updateNotification
} from "../notification.validation";


export type updateNotificationtDto =
    z.infer<ReturnType<typeof updateNotification>>;

export type deleteNotificationtDto =
    z.infer<ReturnType<typeof deleteNotification>>;

export type GetNotificationtDto =
    z.infer<ReturnType<typeof GetNotifications>>;