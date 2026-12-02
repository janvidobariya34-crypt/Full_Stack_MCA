
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

const Admission = require('../models/Admission');

// Document upload settings
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = /pdf|jpg|jpeg|png/;
        const ext = allowed.test(
            path.extname(file.originalname).toLowerCase()
        );
        const mime = allowed.test(file.mimetype);

        if (ext && mime) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF, JPG and PNG files are allowed'));
        }
    }
});

// Submit Admission
router.post('/', upload.single('document'), async (req, res) => {
    try {
        const admission = new Admission({
            ...req.body,
            percentage: Number(req.body.percentage),
            document: req.file ? req.file.filename : ''
        });

        const saved = await admission.save();

        res.status(201).json({
            message: 'Admission application submitted successfully',
            admission: saved
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Get All Applications
router.get('/', async (req, res) => {
    try {
        const admissions = await Admission.find().sort({
            createdAt: -1
        });

        res.json(admissions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Check Application by Email
router.get('/status/:email', async (req, res) => {
    try {
        const admission = await Admission.findOne({
            email: req.params.email.toLowerCase()
        }).sort({ createdAt: -1 });

        if (!admission) {
            return res.status(404).json({
                message: 'No application found'
            });
        }

        res.json(admission);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Approve or Reject Application
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;

        if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid application status'
            });
        }

        const admission = await Admission.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!admission) {
            return res.status(404).json({
                message: 'Application not found'
            });
        }

        res.json({
            message: 'Application status updated',
            admission
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete Application
router.delete('/:id', async (req, res) => {
    try {
        const admission = await Admission.findByIdAndDelete(
            req.params.id
        );

        if (!admission) {
            return res.status(404).json({
                message: 'Application not found'
            });
        }

        res.json({
            message: 'Application deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
