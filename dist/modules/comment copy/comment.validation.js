"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePost = exports.deleteComment = exports.GetCommentsWithReplies = exports.updateComment = exports.replyComment = exports.createComment = exports.list = exports.react = void 0;
const zod_1 = require("zod");
const enum_1 = require("../../common/enum");
const validation_js_1 = require("../../common/utlis/validation.js");
const react = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang)
        }),
        body: zod_1.z.strictObject({
            reaction: zod_1.z.enum(enum_1.ReactionEnum).default(enum_1.ReactionEnum.LIKE)
        }),
    });
};
exports.react = react;
const list = (lang) => {
    return zod_1.z.object({
        query: zod_1.z.strictObject({
            page: zod_1.z.coerce.number().min(1),
            limit: zod_1.z.coerce.number().min(1),
            search: zod_1.z.string().optional()
        }),
    });
};
exports.list = list;
const createComment = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang),
            mentions: zod_1.z.array(validation_js_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            content: zod_1.z.string().min(5).max(500000).optional(),
        }),
        files: zod_1.z.array(validation_js_1.generalValidationFields.file(lang).optional()).max(3).optional()
    }).superRefine((data, ctx) => {
        if (!data.body.content && !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ['content'],
                message: 'content is required'
            });
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
    });
};
exports.createComment = createComment;
const replyComment = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang),
            commentId: validation_js_1.generalValidationFields.id(lang),
            mentions: zod_1.z.array(validation_js_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            content: zod_1.z.string().min(5).max(500000).optional(),
        }),
        files: zod_1.z.array(validation_js_1.generalValidationFields.file(lang).optional()).max(3).optional()
    }).superRefine((data, ctx) => {
        if (!data.body.content && !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ['content'],
                message: 'content is required'
            });
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
    });
};
exports.replyComment = replyComment;
const updateComment = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang)
        }),
        body: zod_1.z.strictObject({
            removeAttachments: zod_1.z.array(zod_1.z.string()).min(1).optional(),
            removeMentions: zod_1.z.array(validation_js_1.generalValidationFields.id(lang)).min(1).optional(),
            mentions: zod_1.z.array(validation_js_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: zod_1.z.stringbool({ truthy: ['true'], falsy: ['false'] }).optional(),
            content: zod_1.z.string().min(5).max(500000).optional(),
            privacy: zod_1.z.coerce.number().pipe(zod_1.z.union([
                zod_1.z.literal(enum_1.PrivacyEnum.FRIENDS),
                zod_1.z.literal(enum_1.PrivacyEnum.PUBLIC),
                zod_1.z.literal(enum_1.PrivacyEnum.ONLY_MY)
            ])).optional()
        }),
        files: zod_1.z.array(validation_js_1.generalValidationFields.file(lang).optional()).max(3).optional()
    }).superRefine((data, ctx) => {
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
        if (data.body.removeMentions?.length) {
            data.body.removeMentions = [...new Set(data.body.removeMentions)];
        }
        if (data.body.removeAttachments?.length) {
            data.body.removeAttachments = [...new Set(data.body.removeAttachments)];
        }
    });
};
exports.updateComment = updateComment;
const GetCommentsWithReplies = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang),
        })
    });
};
exports.GetCommentsWithReplies = GetCommentsWithReplies;
const deleteComment = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang),
        })
    });
};
exports.deleteComment = deleteComment;
const UpdatePost = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang),
        }),
        body: zod_1.z.strictObject({
            content: validation_js_1.generalValidationFields.content(lang),
        }),
        files: zod_1.z.array(validation_js_1.generalValidationFields.file(lang)).max(3).optional()
    });
};
exports.UpdatePost = UpdatePost;
