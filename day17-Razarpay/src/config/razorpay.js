import Razorpay from "razorpay"
import config from "./config.js"

const razorpayInstnce = new Razorpay({
    key_id:config.RAZORPAY_KEY_ID,
    key_secret:config.RAZORPAY_KEY_SECRET
});

export default razorpayInstnce