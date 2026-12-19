

const mongoose = require('mongoose');

let notificationSchema = mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    issueId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "issue",
        required: true
    },

    message: {
        type: String,
        required: true
    },

    isRead: {
        type: Boolean,
        default: false
    }

},{timestamps:true});

let notificationModel = mongoose.model("notification",notificationSchema);

module.exports = notificationModel;