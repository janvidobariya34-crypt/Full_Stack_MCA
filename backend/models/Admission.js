
const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        mobile: {
            type: String,
            required: true
        },
        dob: {
            type: String,
            required: true
        },
        gender: {
            type: String,
            required: true
        },
        address: {
            type: String,
            required: true
        },
        course: {
            type: String,
            required: true
        },
        qualification: {
            type: String,
            required: true
        },
        percentage: {
            type: Number,
            required: true
        },
        document: {
            type: String,
            default: ''
        },
        status: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected'],
            default: 'Pending'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Admission', admissionSchema);
