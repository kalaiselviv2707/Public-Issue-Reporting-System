const mongoose =require('mongoose');


let issueSchema =mongoose.Schema({
    title:{
        type:String,
        required:[true,"Please Enter the Name"],
        minlength:[4,"min 4 Char Are Needed in Name"]
    },
    description:{
        type:String,
        required:[true,"Please Fill The Description Field"]
    },
    category:{ 
        type:String,
        required:[true,""],
        enum:["Road","Water","Electricity","Garbage","Drainage","Other"]
    },
    image:{
        type:String,
        default:""
    },
    location:{
        type:String,
        required:[true,"Please Fill the Location Field"]
    },
      reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true
    },
    assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    default: null
},
    status:{
        type:String,
        enum:["Pending","In Progress","Resolved","Rejected"],
        default: "Pending"
    }

},{timestamps:true})

let issueModel =mongoose.model("issue",issueSchema)

module.exports = issueModel;