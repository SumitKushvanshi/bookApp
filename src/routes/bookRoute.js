import express from 'express';
import cloudinary from '../lib/cloudnary.js';
import Book from '../modal/Book.js';
import protectRout from '../middelware/auth.middelware.js';




const router = express.Router();

router.post("/",protectRout, async(req, res) => {
    try {
        const { title, caption, image, rating } = req.body
        if (!image || !title || !caption || !rating) {
            return res.status(400).json({ message: "Please Provied All fieald" })
        }
        //Upload Image in Cloudnary    
        const uploadeResponse = await cloudinary.uploader.upload(image)
        const imageUrl = uploadeResponse.secure_url;


        const newBook = new Book({
            title,
            rating,
            caption,
            image: imageUrl,
            user: req.user._id
            
        })
        await newBook.save()

        res.status(201).json(newBook)
    } catch (error) {
        console.log("Error in upload book data route", error)
        res.status(400).json({ message: "Enternal Error" })

    }
})

router.get("/", protectRout, async (req, res) => {
    try {

        const page = req.query.page || 1;
        const limit = req.query.limit || 5;
        const skip = (page - 1) * limit;
        const book = await Book.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "Username Profileimage")

        const total = await Book.countDocuments()
        res.send({
            book,
            currentPage: page,
            totalBooks: total,
            totalPages: Math.ceil(total / limit)
        })


    } catch (error) {
        console.log("All book are not find", error)
        res.status(401).json({ message: "Internal Error" })

    }
})

router.delete("/:id", protectRout, async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'Bookm is notb Found' });
        if (book.user.tostring() !== req.user._id.tostring()) {
            return res.status(404).json({ message: "User is not found" })
        };

        if(book.imge && book.imge.includes("cloudinary")){
            try {
                const publicId=book.imge.split("/").pop().split(".")[0];
                await cloudinary.uploader.destroy(publicId)
              
            } catch (error) {
                console.log("Error delete error in cloudnary",error)
                
            }
        }


        await book.deleteOne()

    } catch (error) {
        console.log("user are not Delete this post internal Error", error)
        res.status(401).json({ message: "internal error" })

    }
})

router.get("/user",protectRout,async(req,res)=>{
    try {
        const books=await Book.find({user:req.user._id}).sort({createdAt:-1})
        res.json(books)
        
    } catch (error) {
        console.log("Get user bookm error" ,error)
        res.status(500).json({message:"Server Error"})
        
    }

})


export default router;