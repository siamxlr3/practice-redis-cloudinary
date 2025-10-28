const express=require('express');
const {Register, userUpdate, getUser, deleteUser, getSingleUser} = require("../controller/UserController");
const upload = require("../utilitis/multer");
const router=express.Router();


router.post('/register',upload.single("image"), Register);
router.put('/update/:id',upload.single("image"), userUpdate);
router.get('/', getUser);
router.get('/:id', getSingleUser);
router.delete('/:id', deleteUser);

module.exports=router;