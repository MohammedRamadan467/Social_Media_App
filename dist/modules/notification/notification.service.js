"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const exception_1 = require("../../common/exception");
const notification_repository_1 = require("../../common/repository/notification.repository");
class NotificationService {
    notificationRepository;
    constructor() {
        this.notificationRepository = notification_repository_1.notificationRepository;
    }
    async create({ recipient_id, sender_id, target_id, type }) {
        if (recipient_id.toString() === sender_id.toString()) {
            return null;
        }
        const notification = await this.notificationRepository.createOne({
            data: {
                recipient_id,
                sender_id,
                target_id,
                type,
            }
        });
        return notification.toJSON();
    }
    async list(user) {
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
            filter: {
                recipient_id: user._id,
                is_seen: false
            }
        });
        return {
            notifications,
            unseenCount
        };
    }
    async markAsSeen({ notificationId }, user) {
        const notificationExist = await this.notificationRepository.findOne({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            }
        });
        if (!notificationExist) {
            throw new exception_1.NotFoundException("Notification not found");
        }
        return await this.notificationRepository.findOneAndUpdate({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            },
            update: {
                is_seen: true
            }
        });
    }
    async markAllAsSeen(user) {
        return await this.notificationRepository.updateMany({
            filter: {
                recipient_id: user._id,
                is_seen: false
            },
            update: {
                is_seen: true
            }
        });
    }
    async deleteNotification({ notificationId }, user) {
        const notificationExist = await this.notificationRepository.findOne({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            }
        });
        if (!notificationExist) {
            throw new exception_1.NotFoundException("Notification not found");
        }
        return await this.notificationRepository.deleteOne({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            }
        });
    }
}
exports.default = new NotificationService();
