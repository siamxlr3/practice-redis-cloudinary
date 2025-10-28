const mongoose = require('mongoose');


const CommentSchema=new mongoose.Schema({
    comment:String,
    username: String,
    userID:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
    blogID:{type:mongoose.Schema.Types.ObjectId,ref:"Blog",required:true},
}, { timestamps: true });

const CommentModel=mongoose.model('Comment',CommentSchema);
module.exports=CommentModel;