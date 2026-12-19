const express = require('express');
const mongoose = require('mongoose');
const bcrypt =require('bcrypt');
const jwt =require('jsonwebtoken');
const userModel =require('./Schemas/userSchema');
const issueModel =require('./Schemas/issueSchema');
const issuestatusModel =require('./Schemas/issuestatusSchema');
const dotenv =require('dotenv').config();
const helmet =require('helmet');
const limiter =require('express-rate-limit');
const notificationModel = require('./Schemas/notificationSchema');

//creating server
const app =express();
app.use(express.json())
app.use(helmet())

const rateLimit =limiter.rateLimit({
    windowMs :5*60*1000,
    limit:5,
    message:"Please Try After 5 Minutes"
})

app.use("/login",rateLimit)
app.use("/register",rateLimit)

//Middleware

function middleware(req,res,next){
    let auth =req.headers.authorization
    if(!auth){
        res.status(401).send({"message":"unauthorized User"})
    }
    else{
        let token =auth.split(" ")[1];
        if(!token){
            res.status(401).send({"Message":"Unauthorized User"})
        }
        else{
            jwt.verify(token,process.env.secret_Key,(err,sucess)=>{
                if(sucess){
                    req.email = sucess;
                    console.log(sucess)
                    next()
                }
                else{
                    res.status(401).send({"message":"Invalid Token"})
                }
            })
        }
    }
}


//Register Endpoint

app.get('/register',(req,res)=>{
    userModel.find()
    .then((data)=>{
        res.send(data)
    })
    .catch((err)=>{
        console.log(err)
    })
})


app.post('/register',(req,res)=>{
   // let userCred = req.body;
   // userModel.create(userCred)
   // .then(()=>res.send("User Created"))
    //.catch((err)=>console.log(err))
    let userCred = req.body;
    try{
        bcrypt.hash(userCred.password,10,async(err,hpass)=>{
           if(hpass){
            userCred.password =hpass;
            let data = await userModel.create(userCred)
          res.status(201).send({"message":"User Created Successfully"})
           }
        })
    }
  catch(err){
    console.log(err)
}
}) 

//Login Endpoint
app.post("/login",async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"User Not Found"})
        }
        else{
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(success){
                    jwt.sign(userCred.email,process.env.secret_Key,(err,token)=>{
                        if(token){
                            res.send({"message":"User Login Successful","Token":token})
                        }
                        else{
                            res.send({"message":"Token Not Generated"})
                        }
                    })
                }
                else{
                    res.send({"message":"Incorrect Password"})
                }
            })
        }
    }
    catch(err){
        console.log(err)
    }
})



//Issue Endpoint
 app.get('/issue',middleware,async(req,res)=>{
    try{
        let data = await issueModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
 })

//Searching a specific Issue 

app.get("/issue/:title",middleware,async(req,res)=>{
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
})

//User Adding  Issue 
app.post('/addIssueTrack', middleware, async (req, res) => {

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
});
//Tracking My Issue
 app.get("/myissue/:id", middleware, async(req,res)=>{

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
});


//My Issues
app.get("/myIssues",middleware,async(req,res)=>{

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
});


//My Profile
app.get("/myProfile",middleware,async(req,res)=>{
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
});

//Update My Profile

app.put("/updateProfile",middleware,async(req,res)=>{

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
});

//Update Issue  By Id
app.put("/updateIssue/:id",middleware,async(req,res)=>{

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
});


//My Notifications
app.get("/myNotifications",middleware,async(req,res)=>{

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
});


//ADMIN MIDDLEWARE
async function adminMiddleware(req,res,next){

    try{
        let userData = await userModel.findOne({
            email:req.email
        });

        if(!userData){
            return res.status(404).send({
                message:"User Not Found"
            });
        }

        if(userData.role !== "Admin"){
            return res.status(403).send({
                message:"Access Denied Admin Only"
            });
        }

        next();
    }
    catch(err){
        console.log(err);

        res.status(500).send({
            message:"Server Failed to Load"
        });
    }
}

//View All Users

app.get("/allUsers",middleware,adminMiddleware,async(req,res)=>{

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

});
//View All Issues
app.get("/allIssues",middleware,adminMiddleware,async(req,res)=>{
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
});

//Update Issue Status
app.put("/updateIssueStatus/:id",middleware,adminMiddleware,async(req,res)=>{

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

});


//View Issue Status History
app.get("/issueStatus/:id",middleware,adminMiddleware,async(req,res)=>{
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
});

//Delete User

app.delete("/deleteUser/:id",middleware,adminMiddleware,async(req,res)=>{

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

});

//Assign Complaint

app.put("/assignIssue/:id",middleware,adminMiddleware,async(req,res)=>{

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

});

//My Notifications

app.get("/myNotifications",middleware,async(req,res)=>{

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

});


//MongoBB connection
mongoose.connect("mongodb://localhost:27017/Report")
.then(()=>{
    console.log("MongoDB is connected Successsfully")
}) 
.catch((err)=>{
    console.log(err)
})


//Assigning the port number to the server
app.listen(6427,()=>{
    console.log("Server is running on port 6427")
})
