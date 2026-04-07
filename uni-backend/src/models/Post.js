import mongoose from 'mongoose'

const PostSchema = new mongoose.Schema({
    description: {
        type: String,
        required: true,
        trim: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId, // References a User document by its ObjectId
        ref: 'User',                 // Specifies the model to use for population
        required: true
    },
    image : [{
        type: String,
        required: true
    }],
    category : {
        type: String,
        enum: ['certificate', 'hackathon', 'project' , 'others' , 'post'],
        default: 'post',
    } ,
        
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Like', // Array of User IDs who liked the post
        },
    ],
    comments: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Comment' // Changed from 'User' to 'Comment'
        }
    ]
}, {
    timestamps: true,
})

const Post = mongoose.model('Post', PostSchema)
export default Post;
