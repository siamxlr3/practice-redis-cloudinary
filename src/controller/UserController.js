const bcrypt=require('bcrypt')
const UserModel=require("../model/UserModel")
const client=require("../utilitis/RedisClient")
const cloudinary=require("../utilitis/Cloudinary")

const Register=async (req,res)=>{
    try {
        const {username,email,password,instagram,facebook,linkedin,bio}=req.body;
        let imageURL=""

        if(req.file){
            const result=await cloudinary.uploader.upload(req.file.path,{
                folder:"user"
            })
            imageURL=result.secure_url;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser=new UserModel({
            username,
            email,
            password: hashedPassword,
            profileImage:imageURL,
            instagram,
            facebook,
            linkedin,
            bio
        })
        await newUser.save();

        await client.del("allUser");

        res.status(200).json({message:"Successfully SigngUP"});
    }catch(err){
        console.log(err);
        res.status(500).json({error:"Something went wrong"});
    }
}


const userUpdate=async(req,res)=>{
    const {id}=req.params;
    const reqBody=req.body;
    try {
        let imageURL;

        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: "user",
            });
            imageURL = result.secure_url;
            reqBody.profileImage = imageURL;
        }

        const user=await UserModel.findByIdAndUpdate(id,reqBody,{new:true})
        if(!user){
            return res.status(400).send({message:"User not found"})
        }

        await client.del("allUser");
        await client.del(`user:${id}`);

        res.status(200).send({message:"User update successfull"})
    }catch(err){
        res.status(500).send({message:"Something went wrong"})
    }
}


const getUser=async(req,res)=>{
    try {
        const cached=await client.get("allUser");
        if(cached){
            return res.status(200).json({message:"find successfully",data:cached});
        }
        const data=await UserModel.find()
        await client.setEx("user",600,JSON.stringify(data))
        if(!data){
            return res.status(400).send({message:"User not found"})
        }
        res.status(200).send({message:"User found successfull",data:data})
    }catch(err){
        res.status(500).send({message:"Something went wrong"})
    }
}

const deleteUser=async (req,res)=>{
    const {id}=req.params;
    try {
        const user=await UserModel.findByIdAndDelete(id);
        if(!user){
            return res.status(404).json({message:"user not found"});
        }

        await client.del("allUser");
        await client.del(`user:${id}`);

        res.status(200).json({message:"user deleted successfully"});
    }catch(err){
        console.log(err);
        res.status(500).json({message:"User deleted failed"});
    }
}


const getSingleUser=async(req,res)=>{
    const {id} = req.params;
    try {
        const cached=await client.get(`singleUser:${id}`);
        if(cached){
            return res.status(200).json({message:"find successfully",data:cached});
        }
        const user=await UserModel.findById(id)
        await client.setEx(`singleUser:${id}`,600,JSON.stringify(user));
        if(!user){
            return res.status(404).json({message:"user not found"});
        }
        res.status(200).json({message:"user finded successfull",data:user});
    }catch(err){
        res.status(500).json({message:"user not found"});
    }
}

module.exports= {Register,userUpdate,getUser,deleteUser,getSingleUser};