const BlogModel=require("../model/BlogModel")
const client=require("../utilitis/RedisClient")
const cloudinary=require("../utilitis/Cloudinary")

const createBlog = async (req, res) => {
    const { title, description, blogcontent, category, author, userID } = req.body;
    let imageURL=""
    try {
        if(req.file){
            const result=await cloudinary.uploader.upload(req.file.path,{
                folder:"blog"
            })
            imageURL=result.secure_url;
        }
        const newBlog = new BlogModel({
            title,
            description,
            blogcontent,
            image:imageURL,
            category,
            author,
            userID
        });
        await newBlog.save();

        await client.del("allBlogs");

        res.status(201).json({ message: "Blog successfully created" });
    } catch (err) {
        res.status(500).json({ message: "Error creating blog" });
    }
};

const getAllBlogs = async (req, res) => {
    try {
        const cached=await client.get('allBlogs');
        if(cached){
           return res.status(200).json({
                message:"All blogs have been find successfully",
                data:JSON.parse(cached)
            })
        }
        const data = await BlogModel.find();
        await client.setEx("allBlogs",600 ,JSON.stringify(data));

        res.status(200).json({ message: "Blogs successfully fetched",  data });
    } catch (err) {
        res.status(500).json({ message: "Error fetching blogs" });
    }
};

const getBlogByID = async (req, res) => {
    const { id } = req.params;
    try {
        const cached=await client.get(`blog:${id}`)
        if(cached){
            return res.status(200).json({
                message:"Blog successfully found",
                data:JSON.parse(cached)
            })
        }
        const data = await BlogModel.findById(id);
        await client.setEx(`blog:${id}`,600 ,JSON.stringify(data))

        if (!data) {
            return res.status(404).json({ message: "Blog not found" });
        }
        res.status(200).json({ message: "Blog successfully fetched", data: data });
    } catch (err) {
        res.status(500).json({ message: "Error fetching blog" });
    }
};

const updateBlog = async (req, res) => {
    const { id } = req.params;
    const reqBody = req.body;
    try {
        let imageURL;

        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: "blog",
            });
            imageURL = result.secure_url;
            reqBody.image = imageURL;
        }

        const data = await BlogModel.findByIdAndUpdate(id,reqBody);
        if (!data) {
            return res.status(404).json({ message: "Blog not found" });
        }

        await client.del("allBlogs");
        await client.del(`blog:${id}`);

        res.status(200).json({ message: "Blog successfully updated" });
    } catch (err) {
        res.status(500).json({ message: "Error updating blog" });
    }
};

const deleteBlog = async (req, res) => {
    const { id } = req.params;
    try {
        const data = await BlogModel.findByIdAndDelete(id);
        if (!data) {
            return res.status(404).json({ message: "Blog not found" });
        }

        await client.del("allBlogs");
        await client.del(`blog:${id}`);

        res.status(200).json({ message: "Blog successfully deleted" });
    } catch (err) {
        res.status(500).json({ message: "Error deleting blog" });
    }
};

const listByKeywordBlog = async (req, res) => {
    try {
        const keyword=req.query.keyword
        const searchRegex={$regex:keyword,$options:"i"};
        const searchQuery={$or:[{category:searchRegex}]}

        const data=await BlogModel.find(searchQuery)
        res.status(200).json({message:"blog successfully found",data:data})
    }catch(err){
        res.status(500).json({message:"blog cannot be found"});
    }
};


const paginationUser = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 3;
        const skip = (page - 1) * limit;

        const totalItems = await BlogModel.countDocuments();
        const data = await BlogModel.find().skip(skip).limit(limit);

        res.status(200).json({
            message: "Blogs fetched successfully",
            page,
            perPage: limit,
            totalItems,
            totalPages: Math.ceil(totalItems / limit),
            data,
        });
    } catch (err) {
        res.status(400).json({ message: "Error fetching blogs", error: err.message });
    }
};

module.exports = {createBlog,listByKeywordBlog,deleteBlog,updateBlog,getBlogByID,getAllBlogs,paginationUser}
