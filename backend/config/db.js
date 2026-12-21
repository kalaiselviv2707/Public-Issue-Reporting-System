const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Atlas Connected Successfully");
})
.catch((err) => {
    console.log("MongoDB Connection Error:", err.message);
});

module.exports = mongoose;