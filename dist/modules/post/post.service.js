"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const node_crypto_1 = require("node:crypto");
const exception_1 = require("../../common/exception");
const repository_1 = require("../../common/repository");
const friendRequest_repository_1 = require("../../common/repository/friendRequest.repository");
const post_repository_1 = require("../../common/repository/post.repository");
const service_1 = require("../../common/service");
const utlis_1 = require("../../common/utlis");
const enum_1 = require("../../common/enum");
class PostService {
    cloudService;
    postRepository;
    userRepository;
    friendRequestRepository;
    constructor() {
        this.postRepository = post_repository_1.postRepository;
        this.userRepository = repository_1.userRepository;
        this.cloudService = service_1.cloudService;
        this.friendRequestRepository = friendRequest_repository_1.friendRequestRepository;
    }
    async getPost(postId, user) {
        const post = await this.postRepository.findOne({ filter: { _id: postId, ...this.getPrivacy(user) } });
        if (!post) {
            throw new exception_1.NotFoundException("Invalid post");
        }
        return post;
    }
    getPrivacy(user) {
        return {
            $or: [
                { privacy: enum_1.PrivacyEnum.PUBLIC },
                { privacy: enum_1.PrivacyEnum.ONLY_MY, createdBy: user._id },
                { privacy: enum_1.PrivacyEnum.FRIENDS, createdBy: { $in: [user._id, ...user.friends] } },
            ]
        };
    }
    async react({ postId }, user, { reaction }) {
        const post = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                ...this.getPrivacy(user)
            },
            update: [
                {
                    $set: {
                        reactions: {
                            $let: {
                                vars: {
                                    userReactions: {
                                        $filter: {
                                            input: "$reactions",
                                            as: "item",
                                            cond: {
                                                $eq: ["$$item.createdBy", user._id]
                                            }
                                        }
                                    }
                                },
                                in: {
                                    $cond: [
                                        { $gt: [{ $size: "$$userReactions" }, 0] },
                                        {
                                            $cond: [
                                                {
                                                    $eq: [
                                                        { $first: "$$userReactions.reaction" },
                                                        reaction
                                                    ]
                                                },
                                                {
                                                    $filter: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        cond: { $ne: ["$$item.createdBy", user._id] }
                                                    }
                                                },
                                                {
                                                    $map: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        in: {
                                                            $cond: [
                                                                {
                                                                    $eq: ["$$item.createdBy", user._id],
                                                                },
                                                                {
                                                                    $mergeObjects: [
                                                                        "$$item",
                                                                        {
                                                                            reaction,
                                                                            updatedAt: "$$NOW"
                                                                        }
                                                                    ],
                                                                },
                                                                "$$item"
                                                            ]
                                                        }
                                                    }
                                                }
                                            ]
                                        },
                                        {
                                            $concatArrays: [
                                                "$reactions",
                                                [{
                                                        createdBy: user._id,
                                                        reaction,
                                                        createdAt: "$$NOW",
                                                        updatedAt: "$$NOW"
                                                    }]
                                            ]
                                        }
                                    ],
                                }
                            }
                        }
                    }
                }
            ]
        });
        return post?.toJSON();
    }
    async list({ page, limit, search }, user) {
        return await this.postRepository.paginate({
            filter: {
                ...this.getPrivacy(user)
            },
            options: {
                populate: [{
                        path: "comments",
                        match: { commentId: { $exists: false } },
                        populate: [{ path: "replies", populate: [{ path: "replies" }] }]
                    }]
            },
            page,
            limit
        });
    }
    async create({ allowShare, privacy, content, mentions }, user, files = []) {
        const assetId = (0, node_crypto_1.randomUUID)();
        let attachments = [];
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new exception_1.NotFoundException("Some of mentioned account not exist");
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({ files, path: `Post/${assetId}` });
        }
        const post = await this.postRepository.createOne({
            data: {
                content,
                attachments,
                allowShare,
                createdBy: user._id,
                mentions,
                privacy
            }
        });
        return post;
    }
    async update({ postId }, { removeAttachments = [], removeMentions = [], allowShare, privacy, content, mentions = [] }, user, files = []) {
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new exception_1.NotFoundException("Some of mentioned account not exist");
        }
        const post = await this.postRepository.findOne({
            filter: { _id: postId, createdBy: user._id }
        });
        if (!post) {
            throw new exception_1.NotFoundException("Invalid postId");
        }
        removeAttachments = removeAttachments.filter(ele => post.attachments.includes(ele));
        const postAttachmentsLength = post.attachments.length + files.length - removeAttachments.length;
        if (postAttachmentsLength > 3) {
            throw new exception_1.BadRequestException("post connot hold more than 3 files");
        }
        const postContent = content ?? post.content;
        if (!postContent && postAttachmentsLength < 1) {
            throw new exception_1.BadRequestException("post cannot be empty");
        }
        let newAttachments = [];
        if (files.length) {
            newAttachments = await this.cloudService.uploadAssets({ files, path: `Post/${post.assetId}` });
        }
        const uPost = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                createdBy: user._id,
                $expr: {
                    $lte: [
                        {
                            $size: {
                                $setUnion: [
                                    {
                                        $setDifference: [
                                            "$attachments",
                                            removeAttachments
                                        ],
                                    },
                                    newAttachments
                                ]
                            }
                        },
                        3
                    ]
                }
            },
            update: [
                {
                    $set: {
                        content: postContent,
                        allowShare: allowShare ?? post.allowShare,
                        privacy: privacy ?? post.privacy,
                        mentions: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$mentions",
                                        removeMentions.map(ele => (0, utlis_1.toObjectId)(ele))
                                    ]
                                },
                                mentions.map(ele => (0, utlis_1.toObjectId)(ele))
                            ]
                        },
                        attachments: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$attachments",
                                        removeAttachments
                                    ]
                                },
                                newAttachments
                            ]
                        }
                    }
                }
            ]
        });
        if (!uPost) {
            if (newAttachments?.length) {
                await this.cloudService.deleteAssets({ Keys: newAttachments });
            }
            throw new exception_1.NotFoundException("Invalid post");
        }
        if (removeAttachments?.length) {
            await this.cloudService.deleteAssets({ Keys: removeAttachments });
        }
        return uPost;
    }
    async getAllPost(user) {
        const posts = await this.postRepository.find({
            filter: {
                userId: user._id
            }
        });
        return posts;
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
