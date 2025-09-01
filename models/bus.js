const mongoose = require('mongoose');

mongoose.connect('process.env.DATA_BASE_CONNECTION');

const busSchema= mongoose.Schema({
    name:String,
    route:String,
    capacity:Number,
    stationId:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'station'
        }
    ]
   
});

 module.exports=mongoose.model("bus",busSchema);