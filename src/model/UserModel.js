const mongoose = require('mongoose');


const UserSchema=new mongoose.Schema({
    username: {type:String,required:true},
    email: {type:String,required:true,unique:true},
    password: {type:String,required:true},
    profileImage:String,
    instagram: String,
    facebook: String,
    linkedin: String,
    bio: String,
}, { timestamps: true });

const UserModel=mongoose.model('User',UserSchema);
module.exports=UserModel;