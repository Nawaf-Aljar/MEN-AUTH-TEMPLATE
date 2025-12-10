// imports
const express = require("express") 
const app = express() 
require("dotenv").config() 
const mongoose = require("mongoose") 
const morgan = require("morgan")
const methodOverride = require("method-override")
const expressSession = require("express-session")
const isSignedIn = require("./middleware/isSignedIn")
const {MongoStore}= require("connect-mongo");
const passUserToView = require("./middleware/pass-user-to-view.js")



//controller
const authCtrl = require("./controllers/auth")
const session = require("express-session")

// Middleware
app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }))
app.use(methodOverride("_method")); 
app.use(morgan("dev")) 
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: true,
        store: MongoStore.create({
            mongoUrl: process.env.MONGODB_URI
        })
    })
)
app.use(passUserToView);

//port
const port = process.env.PORT ? process.env.PORT: "3000"

async function conntectToDB(){ 
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Connected to Database")
    }
    catch(error){
        console.log("Error Occured",error)
    }
}

conntectToDB()

//public
app.get("/", async (req,res) => {
    res.render("index.ejs")
})

app.use("/auth", authCtrl)

//protected
app.use(isSignedIn) //everything below this is protected and need to be signed in 
app.get("/vip-lounge", async (req,res) =>{
    res.send("VIP Page")
} )
app.listen(port,()=>{
    console.log(`App is running on port ${port}`) 
})