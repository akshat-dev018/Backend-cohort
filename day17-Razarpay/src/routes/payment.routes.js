import express from "express"
import productModel from "../models/product.model.js";
import razorpayInstnce from "../config/razorpay.js";
import paymentModel from "../models/payment.model.js"

const router = express.Router();

// description : create an order for specified product with raorpay
router.post("/:productId/order", async (req,res)=>{
    
    const {productId} = req.params;

    const product = await productModel.findById(productId);

    if(!product){
        return res.status(404).json({
            message:"Product not found"
        });
    }

    const order = await razorpayInstnce.orders.create({
        amount: product.price.amount*100,
        currency: product.price.currency,
        receipt: `order_rcptid_${productId}`,
        notes:{
            productId: productId,
            productName : product.title,
        }
    })

    const payment = (await paymentModel.create({
        orderId:order.id,
        productId: productId,
        amount : product.price.amount,
        currency: product.price.currency,
        status:"pending",
    })).toObject();

    return res.status(201).json({...payment,keyId: razorpayInstnce.key_id});

})


// description : Verify the payment for the specified product with razorpay
router.post("/:orderId/verify" , async(req,res)=>{

    const payment = await paymentModel.findOne({
        orderId: req.params.orderId,
        status:"pending"
    });

    if(!payment){
        return res.status(404).json({
            message:"Payment not found or already verified"
        });
    }

})

export default router;