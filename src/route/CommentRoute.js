const express=require('express');
const {createComment, getAllComments, getCommentByID, updateComment, deleteComment} = require("../controller/CommentController");

const router=express.Router()

router.post('/create', createComment);
router.get('/', getAllComments);
router.get('/:id', getCommentByID);
router.put('/update/:id', updateComment);
router.delete('/delete/:id', deleteComment);

module.exports=router;