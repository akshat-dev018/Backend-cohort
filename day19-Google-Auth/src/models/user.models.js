import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
    unique: true,
    sparse: true  // sparse: password users have no googleId
    }, 
     email:{
        type: String, 
        required: true, 
        unique: true, 
        lowercase: true 
    },
  name:     String,
  avatar:   String,
  password: {   // conditionaly required
    type: String, 
    required: function(){
      return !this.googleId
    }
    },              
    }, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;