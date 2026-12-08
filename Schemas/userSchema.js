const mongoose = require('mongoose');

let userSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Please Enter the Name"],
        minlength:[3,"Atleast 3 char Needed In Name"]
    },
    email:{
        type:String,
        unique:[true,"Already Email Register"],
        required:[true,"Please Pass Email ID"]
    },
    age:{
        type:Number,
        required:[true,"Please Enter the Age"],
        min:[16,"Atleast Age should Be Greater than 16"]
    },
    password:{
        type:String,
        required:[true,"Password is Required"],
        minlength:[8,"min Char is Required"]
    },
    phonenumber:{
        type:Number,
        required:[true,"Please Enter the Phone number"],
        minlength:[10,"Minimum 10 Digits Required"],
        maxlength:[10,"Maximum 10 Digits Allowed"]
    },
    role:{
         type:String,
         required:[true,"Role Field is Mandatory"],
         enum:["user","Admin"]
    }
},{timestamps:true})



//Model

let userModel =mongoose.model("user",userSchema);

module.exports = userModel;