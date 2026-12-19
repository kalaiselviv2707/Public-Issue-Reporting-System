const mongoose = require('mongoose');
const dotenv = require('dotenv').config();

mongoose.connect("mongodb://localhost:27017/Report")
.then(()=>{
    console.log("MongoDB is connected Successsfully")
}) 
.catch((err)=>{
    console.log(err)
})