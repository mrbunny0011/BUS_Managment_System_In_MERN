const express = require("express");
const app= express();
const bcrypt= require("bcrypt");
const cookieParser = require('cookie-parser');
const jwt=require('jsonwebtoken');
const path=require('path');


//Schemas Rquires
const userModel = require("./models/user");
const busModel = require("./models/bus");
const stationModel = require("./models/station");


app.set('view engine','ejs');
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser())
app.use(express.static(path.join(__dirname,'public')));


app.get("/",(req,res)=>{
    res.render("main");
})
// show bus
app.get("/bus",async (req,res)=>{
    let buses=await busModel.find();

    res.render("bus",{buses});
})
// showe bus Stations
app.get("/Station/:id",async (req,res)=>{
    let bus= await busModel.findOne({_id:req.params.id}).populate("stationId");

    res.render("Station" ,{bus})
})


// Create and Read Bus Route 
app.get("/createBus",async (req,res)=>{
    let buses=await busModel.find();

    res.render("createBus",{buses});
})
//Create Post route
app.post("/createbus",async (req,res)=>{
    let{name, route, capacity, stationId}=req.body;
    let bus=await busModel.create({
        name,
        route,
        capacity
    });
    res.redirect("/createBus")
})

// Delete Bus route 
app.get ("/delete/:id", async (req, res)=>{
    let bus = await busModel.findOneAndDelete({_id:req.params.id});
    bus.stationId.forEach( async (station) => {
        await stationModel.findOneAndDelete({_id:station})
    });
    res.redirect("/createBus");
})

//Edit bus details
app.get("/edit/:id",async (req,res)=>{
    let bus= await busModel.findOne({_id:req.params.id})
    res.render("editbus" ,{bus})
})
//Edit bus details
app.post('/editbus/:id',async (req,res)=>{
    let{name, route, capacity}=req.body;
    let bus = await busModel.findOneAndUpdate(
        {_id:req.params.id},
        {
        name,
        route,
        capacity
    },
    {new:true}
);
    res.redirect("/createBus")
})

// Add Bus  Station 
app.get("/addStation/:id",async (req,res)=>{
    let bus= await busModel.findOne({_id:req.params.id}).populate("stationId");

    res.render("addStation" ,{bus})
})

app.post("/createStation/:id",async (req,res)=>{
    let{name , arrival, departure}= req.body;
    let station= await stationModel.create({
        name,
        arrival,
        departure
    });
    let bus= await busModel.findOne({_id:req.params.id})
    bus.stationId.push(station._id);
    await bus.save();
    res.redirect(`/addStation/${bus._id}`);
})

//Delete Bus Station
app.get ("/delete/:busid/:stationid", async (req, res)=>{
    let station = await stationModel.findOneAndDelete({_id:req.params.stationid});

    let bus = await busModel.findOne({_id:req.params.busid});
    bus.stationId.splice(bus.stationId.indexOf(req.params.stationid),1);
    await bus.save();
    res.redirect(`/addStation/${bus._id}`);
})

//Edit Bus Station
app.get ("/edit/:busid/:stationid", async (req, res)=>{
    let station= await stationModel.findOne({_id:req.params.stationid})
    let bus= await busModel.findOne({_id:req.params.busid})
    res.render('editStation',{bus,station})
})
app.post('/edit/:busid/:stationid',async (req,res)=>{
    let{name , arrival, departure}= req.body;
    let station = await stationModel.findOneAndUpdate(
        {_id:req.params.stationid},
        {
        name,
        arrival,
        departure
    },
    {new:true}
);
res.redirect(`/addStation/${req.params.busid}`);
})

//Proflile Route
app.get("/profile",islogin,async (req,res)=>{
    let user= await userModel.findOne({_id:req.user.userid})
    let role= user.role;
    if(role === "admin"){
        res.render("adminProfile",{user})
    }
    else{
        res.render("userProfile",{user})
    }
})

//Error Routes
app.get("/error",(req,res)=>{
    res.render("error")
})

app.get("/EmailError",(req,res)=>{
    res.render("EmailError")
})

//=====SIGNUP LOGIN =========
app.get("/createUser",(req,res)=>{
    res.render("createUser")
})
app.post("/createuser",async (req,res)=>{ 
    let role="student";
    let{name ,email, password }=req.body;
if(name=="admin" && password=="admin"){
    role="admin";
}
    let user=await userModel.findOne({email});
    if(user) return res.redirect("EmailError");

    bcrypt.genSalt(10,function(err,salt){
        bcrypt.hash(password,salt, async (err,hash)=>{
            let user= await userModel.create({
                name,
                email,
                password: hash,
                role
            });
            let token = jwt.sign({email:email,userid:user._id} ,'secret');
            res.cookie('token',token);

            res.redirect("/profile")
        })
})
})

//Login
app.get("/loginUser",(req,res)=>{
    res.render("loginUser")
})
app.post("/loginuser", async (req,res)=>{
    let{email, password }=req.body;

    let user=await userModel.findOne({email});
    if(!user) return res.redirect("/error");

    bcrypt.compare(password,user.password,(err,result)=>{
        if(result) {
            let token = jwt.sign({email:email,userid:user._id} ,'secret');
            res.cookie('token',token);
            res.redirect("/profile")
        }
        // else res.send('something wrong');
        else res.redirect("/error");
    })
        
 })

 
 //Mideleware
 function islogin(req,res,next){
    if(req.cookies.token === "") res.redirect('/');
    else{
        let data=jwt.verify(req.cookies.token,"secret");
        req.user=data;
        next();
    }
}


// LogOut Routes
app.get("/logout",(req,res)=>{
    res.cookie('token',"");
    res.redirect("/loginUser");
})

app.listen(3000,()=>{
    console.log("My Server is Running ......!");
});