"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const post_model_1 = require("./post.model");
const commentSchema = new mongoose_1.default.Schema({
    assetId: { type: String },
    content: {
        type: String,
        minLength: 2,
        maxLength: 50000,
        required: function () {
            return !this.attachments?.length;
        },
    },
    attachments: [String],
    createdBy: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    mentions: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: "User" }],
    postId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "Post", required: true },
    reactions: [post_model_1.reactionSchema],
    commentId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "Comment" },
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    autoIndex: true,
    strict: true,
    strictQuery: true
});
commentSchema.virtual("replies", {
    localField: "_id",
    foreignField: "commentId",
    ref: "Comment",
    justOne: true
});
exports.CommentModel = mongoose_1.default.models.Comment || mongoose_1.default.model("Comment", commentSchema);
