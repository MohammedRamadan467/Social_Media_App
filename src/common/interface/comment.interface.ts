import mongoose from "mongoose";
import { IPost, IReaction } from "./post.interface";
import { IUser } from "./user.interface";

export interface IComment{
assetId:string;
content?:string;
createdBy:mongoose.Types.ObjectId | IUser;
mentions?:mongoose.Types.ObjectId[] | IUser[];
attachments?:string[]
reactions?:IReaction[]
postId:mongoose.Types.ObjectId | IPost;
commentId?:mongoose.Types.ObjectId | IComment;
createdAt:string;
updatedAt:string;

 
}