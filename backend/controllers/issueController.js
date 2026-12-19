const userModel = require('../models/User');
const issueModel = require('../models/Issue');

const getIssue = async(req,res)=>{
    try{
        let data = await issueModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
}

const getIssueByTitle = async(req,res)=>{
    let UserIssue =req.params.title;
    try{
        let data =await issueModel.find({title:{$regex:UserIssue,$options:'i'}})
        if(data.length === 0){
            res.status(404).send({"message":"User Name Not found"})
        }
        else{
            res.status(200).send(data)
        }
    }
    catch(err){
        res.status(500).send({"message":"Server Failed to Load"})
        console.log(err)
    }
}

const postAddIssueTrack = async (req, res) => {

    try {
        let userData = await userModel.findOne({
            email: req.email
        });

        if (!userData) {
            return res.status(404).send({
                message: "User Not Found"
            });
        }

        let issueData = req.body;

        issueData.reportedBy = userData._id;

        let data = await issueModel.create(issueData);

        res.status(201).send({
            message: "Issue Added Successfully",
            data: data
        });
    }
    catch (err) {
        console.log(err);

        res.status(500).send({
            message: "Server Failed to Load"
        });
    }
};

const putUpdateIssue = async(req,res)=>{

    let id = req.params.id;

    try{
        let userData = await userModel.findOne({
            email:req.email
        });

        if(!userData){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        let data = await issueModel.findOneAndUpdate(
            {
                _id:id,
                reportedBy:userData._id
            },
            {
                title:req.body.title,
                description:req.body.description,
                category:req.body.category,
                location:req.body.location
            },
            {
                new:true,
                runValidators:true
            }
        );

        if(!data){
            return res.status(404).send({
                message:"Issue Not Found"
            });
        }

        res.status(200).send({
            message:"Issue Updated Successfully",
            data:data
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            message:"Server Failed to Load"
        });
    }
};

const getAllIssues = async(req,res)=>{
    try{
        let data = await issueModel.find()
            .populate("reportedBy","name email");

        res.status(200).send(data);
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            message:"Server Failed to Load"
        });
    }
};

const putAssignIssue = async(req,res)=>{

    let id = req.params.id;

    try{

        let userData = await userModel.findById(req.body.assignedTo);

        if(!userData || userData.role !== "user"){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        let data = await issueModel.findByIdAndUpdate(
            id,
            {
                assignedTo:userData._id
            },
            {
                new:true,
                runValidators:true
            }
        );

        if(!data){
            return res.status(404).send({
                message:"Issue Not Found"
            });
        }

       let issueData = await issueModel.findById(id)
    .populate("assignedTo","name email");

     let notificationModel = require('../models/Notification');
     let notificationData = await notificationModel.create({
    userId:userData._id,
    issueId:issueData._id,
    message:"A new complaint has been assigned to you"
});
        res.status(200).send({
    message:"Issue Assigned Successfully",
    data:issueData,
    notification:notificationData
});


    }
    catch(err){

        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });

    }
};

module.exports = { getIssue, getIssueByTitle, postAddIssueTrack, putUpdateIssue, getAllIssues, putAssignIssue };