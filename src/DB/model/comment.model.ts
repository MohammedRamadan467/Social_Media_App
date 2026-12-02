import mongoose, { HydratedDocument } from "mongoose";
import { IComment } from "../../common/interface";
import { reactionSchema } from "./post.model";

const commentSchema = new mongoose.Schema<IComment>(
    {
        assetId:{type:String},
        content: {
            type: String,
            minLength: 2,
            maxLength: 50000,
            required: function (this) {
                return !this.attachments?.length;
            },

        },
        attachments: [String],
        createdBy:{type:mongoose.Schema.Types.ObjectId,ref:"User" , required:true},
        mentions:[{type:mongoose.Schema.Types.ObjectId,ref:"User"}],
        postId:{type:mongoose.Schema.Types.ObjectId,ref:"Post",required:true},
        reactions:[reactionSchema],
        commentId:{type:mongoose.Schema.Types.ObjectId,ref:"Comment"},


    },
    {
        timestamps: true,
        toObject: { virtuals: true },
        toJSON: { virtuals: true },
        autoIndex: true,
        strict: true,
        strictQuery: true

    }
)


commentSchema.virtual("replies" , {
    localField:"_id",
    foreignField:"commentId",
    ref:"Comment",
    justOne:true
})

export const CommentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema)
export type HComment = HydratedDocument<IComment>