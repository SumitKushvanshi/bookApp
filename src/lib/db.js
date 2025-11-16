import mongoose from 'mongoose'




 async function connectionDB(){
    try {

        const conn= await mongoose.connect(process.env.URL)
        console.log("MongoDb is connected Successfully");
        
    } catch (error) {
        console.log("Don't connect the mongodb to App",error)
        process.exit(1)
    }
    
}

export default connectionDB