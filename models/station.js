const mongoose = require('mongoose');

const stationSchema= mongoose.Schema({
    name:String,
    departure:String,
    arrival:String
});

 module.exports=mongoose.model("station",stationSchema);