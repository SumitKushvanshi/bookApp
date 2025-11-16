import express from 'express';
import dotenv from "dotenv";

import authantication from './routes/authantication.js';
import connectionDB from './lib/db.js';
import bookRoute from './routes/bookRoute.js';
import cors from 'cors'
dotenv.config({path:'../.env'})
const PORT=process.env.PORT





const app=express()

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }))
app.use(cors())


app.use('/api/auth',authantication)
app.use('/api/books',bookRoute)
app.get('/',(req,res)=>{
    res.send("hii")
})




app.listen(PORT,()=>{
    console.log(`server is running in ${PORT}`)
   
    connectionDB()
})






