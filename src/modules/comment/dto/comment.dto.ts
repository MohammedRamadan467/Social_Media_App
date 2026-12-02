import z from "zod";
import { createComment, deleteComment, GetCommentsWithReplies, list, react, replyComment, updateComment } from "../comment.validation";

export type CreateCommenttDto = z.infer<ReturnType<typeof createComment>>
export type updateCommenttDto = z.infer<ReturnType<typeof updateComment>>
export type deleteCommenttDto = z.infer<ReturnType<typeof deleteComment>>
export type ReplyCommenttDto = z.infer<ReturnType<typeof replyComment>>
export type GetCommenttDto = z.infer<ReturnType<typeof GetCommentsWithReplies>>
export type ListDto = z.infer<ReturnType<typeof list>>
export type ReactDto = z.infer<ReturnType<typeof react>>
