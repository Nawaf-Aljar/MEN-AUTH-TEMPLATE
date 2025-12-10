const isSignedIn = (req,res,next) => {
    if(req.session.user){
    console.log("You are logged in, welcome to the party") 
    next()
    }
    else{
        console.log("Unauthoried!")
      return  res.redirect("/")
    }
}
module.exports = isSignedIn