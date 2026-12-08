const express = require('express');
const mongoose = require('mongoose');
const bcrypt =require('bcrypt');
const jwt =require('jsonwebtoken');
const userModel =require('./Schemas/userSchema');
const issueModel =require('./Schemas/issueSchema');

//creating server
const app =express();
app.use(express.json());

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

//Login Endpoint
app.post("/login",async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data){
             return res.send({"message":"User Not Found"})
        }
        else{
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(success){
                    jwt.sign(userCred.email,"Kalai_07",(err,token)=>{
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


//Food Endpoint
 app.get('/issue',async(req,res)=>{
    try{
        let data = await issueModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
 })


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
