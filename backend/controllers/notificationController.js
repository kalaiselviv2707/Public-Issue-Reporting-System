const userModel = require('../models/User');
const issueModel = require('../models/Issue');
const issuestatusModel = require('../models/IssueStatus');
const notificationModel = require('../models/Notification');

const getMyNotifications = async(req,res)=>{

    try{
        let userData = await userModel.findOne({
            email:req.email
        });

        if(!userData){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        let issueData = await issueModel.find({
            reportedBy:userData._id
        });

        let data = await issuestatusModel.find({
            issueId:{$in:issueData.map((item)=>item._id)}
        }).populate("issueId");

        res.status(200).send(data);
    }
    catch(err){
        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });
    }
};

const getMyNotificationsNotificationModel = async(req,res)=>{

    try{

        let userData = await userModel.findOne({
            email:req.email
        });

        if(!userData){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        let data = await notificationModel.find({
            userId:userData._id
        })
        .populate("issueId")
        .sort({createdAt:-1});

        res.status(200).send(data);

    }
    catch(err){

        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });

    }
};

const putUpdateIssueStatus = async(req,res)=>{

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

        let data = await issueModel.findByIdAndUpdate(
            id,
            {
                status:req.body.status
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

        data = await issueModel.findById(id)
        .populate("assignedTo","name email");

        let statusData = await issuestatusModel.create({
            issueId:data._id,
            status:req.body.status,
            updatedBy:userData._id
        });

        res.status(200).send({
            message:"Issue Status Updated Successfully",
            data:data,
            status:statusData
        });

    }
    catch(err){

        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });

    }
};

const getIssueStatus = async(req,res)=>{
    let id = req.params.id;
    try{
        let data = await issuestatusModel.find({
            issueId:id
        })
        .populate("updatedBy","name email")
        .populate("issueId");

        if(data.length === 0){
            return res.status(404).send({
                message:"Issue Status Not Found"
            });
        }

        res.status(200).send(data);
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            message:"Server Failed to Load"
        });
    }
};

const deleteDeleteUser = async(req,res)=>{

    let id = req.params.id;

    try{

        let userData = await userModel.findById(id);

        if(!userData){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        if(userData.role === "Admin"){
            return res.status(403).send({
                message:"Admin Cannot Be Deleted"
            });
        }

        let issueData = await issueModel.find({
            reportedBy:id
        });

        await issuestatusModel.deleteMany({
            issueId:{$in:issueData.map((item)=>item._id)}
        });

        await issueModel.deleteMany({
            reportedBy:id
        });

        await userModel.findByIdAndDelete(id);

        res.status(200).send({
            message:"User Deleted Successfully"
        });

    }
    catch(err){

        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });

    }
};

module.exports = { getMyNotifications, getMyNotificationsNotificationModel, putUpdateIssueStatus, getIssueStatus, deleteDeleteUser };