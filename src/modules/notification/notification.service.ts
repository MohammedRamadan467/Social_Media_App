import {
    NotAllowedException,
    NotFoundException
} from "../../common/exception";

import { IUser } from "../../common/interface";
import { INotification } from "../../common/interface/notification.interface";
import { notificationRepository, NotificationRepository } from "../../common/repository/notification.repository";
import { HUser } from "../../DB/model";

class NotificationService {

    private readonly notificationRepository: NotificationRepository;

    constructor() {
        this.notificationRepository = notificationRepository;
    }


    // CREATE
    async create({
        recipient_id,
        sender_id,
        target_id,
        type
    }: INotification) {

        if(recipient_id.toString() === sender_id!.toString()) {
            return null;
        }

        const notification = await this.notificationRepository.createOne({
            data: {
                recipient_id,
                sender_id,
                target_id,
                type,
            }
        })

        return notification.toJSON();
    }


    // READ
    async list(user: IUser) {

    const notifications = await this.notificationRepository.find({
        filter: {
            recipient_id: user._id
        },
        options: {
            sort: {
                createdAt: -1
            },
            populate: [
                { path: "sender_id" },
                { path: "target_id" }
            ]
        }
    });

    const unseenCount = await this.notificationRepository.countDocuments({
        filter:{
          recipient_id: user._id,
          is_seen: false
        }
    });

    return {
        notifications,
        unseenCount
    };
}


    // UPDATE ONE
    async markAsSeen({notificationId} : {notificationId : string}, user: HUser ) {

        const notificationExist = await this.notificationRepository.findOne({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            }
        })

        if(!notificationExist) {
            throw new NotFoundException("Notification not found")
        }

        return await this.notificationRepository.findOneAndUpdate({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            },
            update: {
                is_seen: true
            }
        })
    }


    // UPDATE ALL
    async markAllAsSeen(user: IUser) {

        return await this.notificationRepository.updateMany({
            filter: {
                recipient_id: user._id,
                is_seen: false
            },
            update: {
                is_seen: true
            }
        })
    }


    // DELETE
    async deleteNotification( {notificationId}: {notificationId : string}, user: IUser ) {

        const notificationExist = await this.notificationRepository.findOne({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            }
        })

        if(!notificationExist) {
            throw new NotFoundException("Notification not found")
        }

        return await this.notificationRepository.deleteOne({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            }
        })
    }

}

export default new NotificationService();