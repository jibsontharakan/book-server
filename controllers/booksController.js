const books=require('../model/bookModel')
const stripe = require('stripe')(process.env.STRIPE_SK);
const {GoogleGenerativeAI}=require('@google/generative-ai')


// addBookController
exports.addBookController=async (req,res)=>{
    console.log("inside add books controller");

    // get book details from req body
    const {title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category}=req.body
    const uploadImages=req.files.map(item=>item.filename)
    const sellerMail=req.payload
    console.log(title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail);
    
    try{
// find existingBook
const existingBook=await books.findOne({title,sellerMail})
if(existingBook){
    // if book found-operation deneid
    res.status(409).json("book already exist...operation failed")
}else{
    // add book to db
    const newBook=await books.create({
        title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail
    })
}
    }catch(err){
        res.status(405).json("error")
    }
}

// getHomeBookController
exports.getHomeBooksController=async(req,res)=>{
    console.log("inside home books controller");
    const homeBooks=await books.find().sort({_id:-1}).limit(4)
    res.status(200).json(homeBooks)
    
}
// get Books Page Controller


exports.getBooksPageController = async (req, res) => {
    console.log("inside get BooksPage controller");

    try {
        const allBooks = await books.find({});

        console.log("Total Books:", allBooks.length);
        console.log("Database Name:", books.db.name);
        console.log("Collection Name:", books.collection.name);

        res.status(200).json(allBooks);
    }
    catch (err) {
        console.log(err);
        res.status(500).json(err);
    }
}



// get userUpload Controller
exports.userUploadController=async(req,res)=>{
    console.log("inside get userUpload books controller");
    const loginUserMail=req.payload
    const uploadBooks=await books.find({sellerMail:loginUserMail})
    res.status(200).json(uploadBooks)

}

// get userBought books Controller
exports.userBoughtController=async(req,res)=>{
    console.log("inside get userBought books controller");
    const loginUserMail=req.payload
    const userPurchasedBooks=await books.find({sellerMail:loginUserMail})
    res.status(200).json(userPurchasedBooks)

}

// removeUserBooksController
exports.removeUserBooksController=async(req,res)=>{
    console.log("inside get remove books controller");
    const loginUserMail=req.payload
    const {id}=req.params
    const removeBooks=await books.findByIdAndDelete({_id:id})
    res.status(200).json(removeBooks)

}

// get single book to view
exports.viewBookController=async(req,res)=>{
    console.log("Inside viewBookController");
    const {id}=req.params
    const bookDetails=await books.findById({_id:id})
    res.status(200).json(bookDetails)
}

// getAllBooksController

exports.getAllBooksController=async(req,res)=>{
    console.log("inside get All Books Controller");
    const allBooks=await books.find()
    res.status(200).json(allBooks)
    
}

// updateBookStatusController
exports.updateBookStatusController=async (req,res)=>{
    console.log("Inside update BookStatus Controller");
    const {id}=req.params
    const updateBooks=await books.findById({_id:id})
    updateBooks.status='approved'
    await updateBooks.save()
    res.status(200).json(updateBooks)
    
}

// bookPaymentController
exports.bookPaymentController=async(req,res)=>{
console.log("inside book PaymentController");
const buyerMail=req.payload
const {id}=req.params
const bookDetails=await books.findById({_id:id})
bookDetails.status='sold'
bookDetails.buyerMail=buyerMail



// checkout session
const line_items = [{
     price_data:{
        currency:'usd',
        product_data:{
            name:bookDetails.title,
            // description:`${bookDetails.author}, ${bookDetails.publisher}`,
            // images:bookDetails.uploadImages,
            // metadata:{
            //      title:bookDetails.title, author: bookDetails.author , price:bookDetails.discountPrice
            // }
        },
        unit_amount:Math.round(bookDetails.discountPrice*100)
     },
     quantity:1
}]

const session = await stripe.checkout.sessions.create({
  success_url: 'http://localhost:5173/payment-success',
  cancel_url: 'http://localhost:5173/payment-failed',
  line_items,
  mode: 'payment',
  payment_method_types:['card']
});
session.url && await bookDetails.save()
res.status(200).json({checkOut:session.url})

}

// get book details using gemini api
exports.generateBooksAIController=async(req,res)=>{
    console.log("inside generate BookAI Controller");
    const genAI=new GoogleGenerativeAI(process.env.GEMINI_AI)

    const {title}=req.body

    const model=genAI.getGenerativeModel({
        model:'gemini-3.5-flash'
    })

const result=await model.generateContent(`give me a short abstract of the book ${title}`)
console.log(result.response);
const reply=result.response
res.status(200).json({
    success:true,
    user:title,
    //reply
    content : reply.candidates[0].content.parts[0].text
})

}