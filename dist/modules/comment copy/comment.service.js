"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_crypto_1 = require("node:crypto");
const exception_1 = require("../../common/exception");
const repository_1 = require("../../common/repository");
const service_1 = require("../../common/service");
const post_1 = require("../post");
class CommentService {
    commentRepository;
    postRepository;
    userRepository;
    postService;
    cloudService;
    constructor() {
        this.commentRepository = repository_1.commentRepository;
        this.postRepository = repository_1.postRepository;
        this.userRepository = repository_1.userRepository;
        this.postService = post_1.postService;
        this.cloudService = service_1.cloudService;
    }
    async create({ postId, content, mentions }, user, files = []) {
        const post = await this.postService.getPost(postId, user);
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new exception_1.NotFoundException("Some of mentioned account not exist");
        }
        const assetId = (0, node_crypto_1.randomUUID)();
        const comment = await this.commentRepository.createOne({
            data: {
                assetId,
                postId,
                content,
                attachments: await this.cloudService.uploadAssets({ files, path: `Post/${post.assetId}/Comment/${assetId}` }),
                createdBy: user._id,
                mentions
            }
        });
        return comment.toJSON();
    }
    async reply({ commentId, postId, content, mentions }, user, files = []) {
        const parentComment = await this.commentRepository.findOne({
            filter: {
                _id: commentId
            },
            options: {
                populate: [{ path: "postId", match: { ...this.postService.getPrivacy(user) } }]
            }
        });
        if (!parentComment?.postId) {
            throw new exception_1.NotFoundException("Fail to find matching comment");
        }
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new exception_1.NotFoundException("Some of mentioned account not exist");
        }
        const assetId = (0, node_crypto_1.randomUUID)();
        const comment = await this.commentRepository.createOne({
            data: {
                assetId,
                commentId,
                postId,
                content,
                attachments: await this.cloudService.uploadAssets({ files, path: `Post/${postId.toString()}/Comment/${parentComment.assetId}` }),
                createdBy: user._id,
                mentions
            }
        });
        return comment.toJSON();
    }
    async updateComment({ content }, { commentId }, user) {
        const commentExist = await this.commentRepository.findOne({
            filter: {
                _id: commentId
            }
        });
        if (!commentExist)
            throw new exception_1.NotFoundException("Comment not found");
        if (commentExist.createdBy.toString() !== user._id.toString())
            throw new exception_1.NotAllowedException("you cannot update this comment");
        const comment = await this.commentRepository.findOneAndUpdate({
            filter: {
                _id: commentId
            },
            update: {
                content
            }
        });
        return comment;
    }
    async getComments({ postId }) {
        const comments = await this.commentRepository.find({
            filter: {
                postId,
                parentId: null
            }
        });
        const commentsWithReplies = await Promise.all(comments.map(async (comment) => {
            const replies = await this.commentRepository.find({
                filter: {
                    parentId: comment._id
                }
            });
            return {
                ...comment.toObject(),
                replies
            };
        }));
        return commentsWithReplies;
    }
    async deleteComment({ commentId }, user) {
        const commentExist = await this.commentRepository.findOne({
            filter: {
                _id: commentId
            }
        });
        if (!commentExist)
            throw new exception_1.NotFoundException("Comment not found");
        const postExist = await this.postRepository.findOne({
            filter: {
                _id: commentExist.postId
            }
        });
        if (!postExist)
            throw new exception_1.NotFoundException("Post not found");
        if (commentExist.createdBy.toString() !== user._id.toString() &&
            postExist.createdBy.toString() !== user._id.toString()) {
            throw new exception_1.NotAllowedException("you cannot delete this comment");
        }
        await this.commentRepository.deleteMany({
            filter: {
                commentId: commentId
            }
        });
        return await this.commentRepository.deleteOne({
            filter: {
                _id: commentId
            }
        });
    }
}
exports.default = new CommentService();
