const userModel = require('../models/User');
const issueModel = require('../models/Issue');
const jwt = require('jsonwebtoken');

const getMyProfile = async(req,res)=>{
    try{
        let data = await userModel.findOne({
            email: req.email
        }).select("-password");

        if(!data){
            return res.status(404).send({
                message:"User Not Found"
            });
        }
        else{
            res.status(200).send(data);
        }
    }
    catch(err){
        res.status(500).send({
            message:"Server Failed to Load"
        });
        console.log(err);
    }
};

const putUpdateProfile = async(req,res)=>{

    try{
        let data = await userModel.findOneAndUpdate(
            {email:req.email},
            {
                name:req.body.name,
                age:req.body.age,
                phonenumber:req.body.phonenumber
            },
            {new:true,runValidators:true}
        );

        if(!data){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        res.status(200).send({
            message:"Profile Updated Successfully",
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

const getMyIssues = async(req,res)=>{

    try{
        let userData = await userModel.findOne({
            email:req.email
        });

        if(!userData){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        let data = await issueModel.find({
            reportedBy:userData._id
        });

        res.status(200).send(data);
    }
    catch(err){
        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });
    }
};

const getMyIssue = async(req,res)=>{

    let id = req.params.id;
    let auth = req.headers.authorization;
    let token = auth.split(" ")[1];

    try{
        let email = jwt.verify(token, process.env.secret_Key);

        let userData = await userModel.findOne({email:email});

        if(!userData){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

       let data = await issueModel.findOne({
    _id:id,
    reportedBy:userData._id
}).populate("assignedTo","name email");

        if(!data){
            return res.status(404).send({
                message:"Issue Not Found"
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

const getAllUsers = async(req,res)=>{

    try{

        let data = await userModel.find().select("-password");

        res.status(200).send(data);

    }
    catch(err){

        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });

    }
};

module.exports = { getMyProfile, putUpdateProfile, getMyIssues, getMyIssue, getAllUsers };