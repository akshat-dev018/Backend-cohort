import mongoose from "mongoose"


const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true
 // same email address se  2 user humare collection mein exist nhi krenge => unique 
    },
    phone:{
        type:String,
        required:true,
        unique:true
    },
    passwordHash:{
        type:String,
        required:true,
    }
})

const userModel = mongoose.model("users",userSchema);

export default userModel