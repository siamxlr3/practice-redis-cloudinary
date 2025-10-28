const express=require("express")
const {createBlog, getAllBlogs, getBlogByID, updateBlog, deleteBlog, listByKeywordBlog, paginationUser} = require("../controller/BlogController");
const upload=require("../utilitis/multer")
const router=express.Router();


router.get("/pagination", paginationUser);
router.get("/search", listByKeywordBlog);
router.post("/create",upload.single("image"), createBlog);
router.get("/", getAllBlogs);
router.get("/:id", getBlogByID);
router.put("/update/:id",upload.single("image"), updateBlog);
router.delete("/delete/:id", deleteBlog);


module.exports=router