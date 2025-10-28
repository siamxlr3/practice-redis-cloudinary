const express = require('express');
const app = express();
const mongoose=require('mongoose');
const cors=require('cors');
const cookieParser=require('cookie-parser');

const port = process.env.PORT || 5000;
require('dotenv').config();


app.use(express.json());
app.use(cookieParser())
app.use(cors());


const UserRoute=require("./src/route/UserRoute")
const blogRoute=require("./src/route/BlogRoute")

app.use("/api/user",UserRoute)
app.use("/api/blog",blogRoute)


async function main(){
    await mongoose.connect(process.env.UB_URL);
}
main().then(()=>console.log("mongoDB connected")).catch(err => console.log(err));


app.listen(port, () => {
    console.log(`Server started on port ${port}`);
})

