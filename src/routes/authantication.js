import express from 'express'
import User from '../modal/userSchema.js';
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs';

const router = express.Router();

const genrateToken = (userid) => {
  return jwt.sign({ userid }, process.env.JWT_SECRET_KEY, { expiresIn: "15d" })

}

router.post('/register', async (req, res) => {

  try {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All feilds are requrired" })
    }



    if (password.length < 6) {
      return res.status(400).json({ message: "Password Length is short" })

    }

    if (username.length < 3) return res.status(400).json({ message: "User Name Alreday too short" })




    const emailExisting = User.findOne({ email });
    if (!emailExisting) return res.status(400).json({ message: 'Email is Already Existing' })




    const usernameExisting = User.findOne({ username })
    if (usernameExisting == username) return res.status(400).send({ message: "UserName is Already Existing" })

    const profileImage = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwWxmlvh-wIYd5cJiFJ58bdiq0TMvP5ruY46kAgqKUf6hUz7VxQ4gAo8k&s"
    const user = new User({
      email,
      username,
      password,
      profileImage

    })

    await user.save()

    const token = genrateToken(user._id)
    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage
      }
    })



  } catch (error) {
    console.log("Error are accer in post API", error);
    res.status(500).json({ message: 'Internal Server error' })



  }



})


router.post('/login', async (req, res) => {
  try {

    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Fill All field" })
    }
    const user = await User.findOne({ email })
    console.log((user.password));
    console.log(password);


    if (!user) return res.status(400).json({ message: "Invalid username and password" })
    //check 

    const userPassword = await user.comparePassword(password)
    if (!userPassword) return res.status(400).json("Invalid credentials")

    //Genrate Token

    const token = genrateToken(user._id);
    res.status(200).json({
      token,


      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        profileImage: user.profileImage
      }


    })

  } catch (error) {
    console.log("Error in login route", error)
    res.status(500).json({ message: "Internal Server Error" })

  }
})


export default router;