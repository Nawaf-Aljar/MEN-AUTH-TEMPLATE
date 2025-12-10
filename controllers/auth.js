const express = require("express")
const router = express.Router()
const User = require("../models/user")
const bcrypt = require("bcrypt")
router.get("/sign-up", async(req,res, next) => {
    res.render("auth/sign-up.ejs")
})
router.post("/sign-up", async (req,res) => {
    const {username, password, confirmPassword} = req.body
    //make sure user does not exist
    const userInDatabase = await User.findOne({username})
    if (userInDatabase){
        console.log('in db')
        return res.send("Username or password is invalid")
    }
    //validate the password match
    if (password !== confirmPassword){
        console.log('password dont match')
        return res.send("Username or password is invalid")
    }
    //take the password and encrypt it in some way
    const hashedPassword = bcrypt.hashSync(password, 10)
    //if the above succeded, create account for user with encrypted password
    req.body.password = hashedPassword
    delete req.body.confirmPassword
    const user = await User.create(req.body)
    //when that succeds, sign in the user

     req.session.user = {
        username: user.username,
        _id: user._id,
    }
    req.session.save(() => {
    res.redirect("/")
    })
})
router.get("/sign-in", async (req,res) => {
    res.render("auth/sign-in.ejs")
})
router.post("/sign-in", async (req,res) => {
     //try to find the user in the database
    const {username, password} = req.body
    const userInDatabase = await User.findOne({username})
    // if user does not excist , redirect to sign up
    if (!userInDatabase){
        return res.send("Username or password is invalid")
    }
    // if user excist compare password
    const isValidPassword = bcrypt.compareSync(password, userInDatabase.password)
    // if the password does not match throw an error
    if(!isValidPassword){
        return res.send("Username or password is not valid")
    }
    // els econtinue with login 
    req.session.user = {
        username: userInDatabase.username,
        _id: userInDatabase._id,
    }
    req.session.save(() => {
    res.redirect("/")
    })
})
router.get("/sign-out", async (req,res) => {
    req.session.destroy(() => {
    res.redirect("/")
    })
})
module.exports = router