const users = require("../model/userModel");
const bCrypt=require('bcrypt')
const jwt=require('jsonwebtoken')

// register
exports.registerController=async(req,res)=>{
    console.log("inside register controller");
     const{username,email,password}=req.body
    try{
       
        const existingUser=await users.findOne({email})
        if (existingUser){
res.status(409).json("user already exist...please login")
        }else{
            let encryptPassword=await bCrypt.hash(password,10)
            const newUser=await users.create({
                username,email,password:encryptPassword
            })
            res.status(201).json(newUser)
        }
    }catch(err){
        res.status(405).json("error")
    }
}

// loginController
exports.loginController=async(req,res)=>{
    console.log("inside login controller");
     const{email,password}=req.body
    try{
       
        const existingUser=await users.findOne({email})
        if (existingUser){
            const isPasswordMatch=await bCrypt.compare(password,existingUser.password)
            if(isPasswordMatch){
                const token = jwt.sign({userMail:email,role:existingUser.role},process.env.jwtSecret)
                res.status(200).json({user:existingUser,token})
            }else{
res.status(409).json("Invalid password")
            }
        }else{
          res.status(409).json("Invalid email")
        }
        }catch(err){
        res.status(405).json("error")
    }
}

// googleLoginController
exports.googleLoginController=async(req,res)=>{
    console.log("inside google login");
    const {email,username,password,profilePic}=req.body
    console.log(profilePic);
    

    try{
        const existingUser=await users.findOne({email})
        if(existingUser){
                const token = jwt.sign({userMail:email,role:existingUser.role},process.env.jwtSecret)
                res.status(200).json({user:existingUser,token})
    }else{
        let encryptPassword=await bCrypt.hash(password,10)
        const newUser=await users.create({
            username,email,password:encryptPassword,profilePic
        })
        const token = jwt.sign({userMail:email,role:newUser.role},process.env.jwtSecret)
                res.status(201).json({newUser,token})
    }
}catch(err){
        res.status(405).json("error")
    }
    
}
// editUsercontroller    user/admin
exports.editUserController=async(req,res)=>{
    console.log("inside edit user ");
    console.log(req.body);
    console.log(req.payload);
    console.log(req.file);
    console.log(req.params);
   const {id}=req.params
   const email=req.payload
   const {username,password,profilePic,bio,role}=req.body
   let encryptPassword=await bCrypt.hash(password,10)
   const updatePicture=req.file? req.file.filename : profilePic

   try{
    const updateUser=await users.findByIdAndUpdate({_id: id},{username,email,password: encryptPassword,profilePic:updatePicture,bio,role},{new: true})
    res.status(200).json(updateUser)
   }catch(err){
    res.status(405).json("error")
   } 
}

// getAllUsersController
exports.getAllUsersController=async(req,res)=>{
    console.log("inside get AllUsers Controller");

    const allUsers= await users.find({role:{$ne:'admin'}})
    res.status(200).json(allUsers)
}
        