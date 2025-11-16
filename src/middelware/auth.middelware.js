import jwt from 'jsonwebtoken'
import User from '../modal/userSchema.js';


const protectRout = async (req, res, next) => {
    try {
        // const token=req.header("Authorization").replace("Bearer","");
        // const token = req.header("Authorization")?.replace("Bearer ", "");
        const authHeader = req.header("Authorization");
        if (!authHeader) {
            return res.status(401).json({ message: "No Authorization header" });
        }

        const token = authHeader.replace("Bearer ", "").trim();


        if (!token) return res.status(401).json({ message: "No Authrization Token Access" })
        //varified Token
        console.log(token)

        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        // console.log("Decoded data", decoded)


        //Find User
        const user = await User.findById(decoded.userid).select("-password");
        // console.log("user is:", user);

        if (!user) return res.status(401).json({ message: "Token is not valid" })

        req.user = user;
        next()
    } catch (error) {
        console.log("Authantication Errror", error)
        res.status(401).json({ message: "Token is not Valid" })
    }
}

export default protectRout
