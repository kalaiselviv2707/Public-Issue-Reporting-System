const userModel = require('../models/User');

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

module.exports = adminMiddleware;