const jwt = require('jsonwebtoken');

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

module.exports = middleware;