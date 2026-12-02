
const express = require('express');
const router = express.Router();

const Student = require('../models/Student');

// GET - All Students
router.get('/', async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST - Add Student
router.post('/', async (req, res) => {
    try {
        const { name, email, mobile, course, semester } = req.body;

        if (!name || !email || !mobile || !course || !semester) {
            return res.status(400).json({
                message: 'Please fill all fields'
            });
        }

        const student = new Student({
            name,
            email,
            mobile,
            course,
            semester
        });

        const savedStudent = await student.save();

        res.status(201).json({
            message: 'Student added successfully',
            student: savedStudent
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// PUT - Update Student
router.put('/:id', async (req, res) => {
    try {
        const updatedStudent = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedStudent) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json({
            message: 'Student updated successfully',
            student: updatedStudent
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// DELETE - Delete Student
router.delete('/:id', async (req, res) => {
    try {
        const deletedStudent = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!deletedStudent) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json({
            message: 'Student deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
