const CommentModel = require("../model/CommentModel");
const client=require("../utilitis/RedisClient")

const createComment = async (req, res) => {
    const { comment, username, userID, blogID } = req.body;
    try {
        const newComment = new CommentModel({
            comment,
            username,
            userID,
            blogID
        });
        await newComment.save();

        await client.del("allComments");

        res.status(201).json({ message: "Comment successfully created", data: newComment });
    } catch (err) {
        res.status(500).json({ message: "Error creating comment", error: err.message });
    }
};

const getAllComments = async (req, res) => {
    try {
        const cached=await client.get('allComment');
        if(cached){
            return res.status(200).json({
                message:"All comment have been find successfully",
                data:cached
            })
        }
        const data = await CommentModel.find()
        await client.setEx("allComment",600 ,JSON.stringify(data));

        if (!data) {
            return res.status(404).json({ message: "No comments found" });
        }
        res.status(200).json({ message: "Comments successfully fetched", data:data });
    } catch (err) {
        res.status(500).json({ message: "Error fetching comments", error: err.message });
    }
};

const getCommentByID = async (req, res) => {
    const { id } = req.params;
    try {
        const cached=await client.get(`comment:${id}`)
        if(cached){
            return res.status(200).json({
                message:"Comment successfully found",
                data:cached
            })
        }
        const data = await CommentModel.findById(id)
        await client.setEx(`comment:${id}`,600 ,JSON.stringify(data))
        if (!data) {
            return res.status(404).json({ message: "Comment not found" });
        }
        res.status(200).json({ message: "Comment successfully fetched", data });
    } catch (err) {
        res.status(500).json({ message: "Error fetching comment", error: err.message });
    }
};

const updateComment = async (req, res) => {
    const { id } = req.params;
    const  comment  = req.body;
    try {
        const data = await CommentModel.findByIdAndUpdate(id,comment, { new: true });
        if (!data) {
            return res.status(404).json({ message: "Comment not found" });
        }

        await client.del("allComments");
        await client.del(`comment:${id}`);

        res.status(200).json({ message: "Comment successfully updated" });
    } catch (err) {
        res.status(500).json({ message: "Error updating comment", error: err.message });
    }
};

const deleteComment = async (req, res) => {
    const { id } = req.params;
    try {
        const data = await CommentModel.findByIdAndDelete(id);
        if (!data) {
            return res.status(404).json({ message: "Comment not found" });
        }

        await client.del("allComments");
        await client.del(`comment:${id}`);

        res.status(200).json({ message: "Comment successfully deleted" });
    } catch (err) {
        res.status(500).json({ message: "Error deleting comment", error: err.message });
    }
};

module.exports = {
    createComment,
    getAllComments,
    getCommentByID,
    updateComment,
    deleteComment,
};
