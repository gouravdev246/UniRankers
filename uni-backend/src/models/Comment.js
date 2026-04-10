import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema({

  postId:  { type: ObjectId, ref: 'Post', required: true, index: true },
  author:  { type: ObjectId, ref: 'User', required: true },
  text:    { type: String, required: true, maxlength: 500 },
  timestamps: true

});

const Comment = mongoose.model('Comment', CommentSchema);
export default Comment;