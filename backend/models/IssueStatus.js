const mongoose = require('mongoose');

let issuestatusSchema = mongoose.Schema({
    issueId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "issue",
        required: [true, "Issue Id is Required"]
    },
    status: {
        type: String,
        enum: ["Pending", "In Progress", "Resolved", "Rejected"],
        required: [true, "Status is Required"]
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: [true, "Admin Id is Required"]
    }
}, { timestamps: true });

let issuestatusModel = mongoose.model("issueStatus", issuestatusSchema);

module.exports = issuestatusModel;