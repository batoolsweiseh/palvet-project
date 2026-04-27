const db = require('../config/db');

// الحصول على جميع الحيوانات
const getAllPets = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM pets ORDER BY created_at DESC'
        );
        res.json(rows);
    } catch (error) {
        console.error('Error fetching pets:', error);
        res.status(500).json({
            message: 'خطأ في جلب البيانات',
            error: error.message
        });
    }
};

// الحصول على حيوان واحد
const getPetById = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM pets WHERE id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'الحيوان غير موجود' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching pet:', error);
        res.status(500).json({
            message: 'خطأ في جلب البيانات',
            error: error.message
        });
    }
};

// إضافة حيوان جديد
const createPet = async (req, res) => {
    try {
        const {
            name, species, breed, age, gender, weight, color,
            image, microchipId, bloodType, distinguishingMarks,
            vaccinated, healthStatus, notes
        } = req.body;

        if (!name || !species) {
            return res.status(400).json({
                message: 'الاسم والنوع مطلوبان'
            });
        }

        const id = Date.now();
        const addedDate = new Date().toISOString().split('T')[0].replace(/-/g, '/');

        const [result] = await db.query(
            `INSERT INTO pets (
                id, owner_id, name, species, breed, age, gender, weight, 
                color, image, microchip_id, blood_type, distinguishing_marks,
                vaccinated, health_status, added_date
            ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, name, species, breed || null, age || null, gender || 'male',
                weight || null, color || null, image || null, microchipId || null,
                bloodType || null, distinguishingMarks || notes || null,
                vaccinated || false, healthStatus || 'healthy', addedDate
            ]
        );

        const [newPet] = await db.query('SELECT * FROM pets WHERE id = ?', [id]);
        res.status(201).json(newPet[0]);
    } catch (error) {
        console.error('Error creating pet:', error);
        res.status(500).json({
            message: 'خطأ في إضافة الحيوان',
            error: error.message
        });
    }
};

// تحديث بيانات حيوان
const updatePet = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name, species, breed, age, gender, weight, color,
            image, microchipId, bloodType, distinguishingMarks,
            vaccinated, healthStatus, notes
        } = req.body;

        if (!name || !species) {
            return res.status(400).json({
                message: 'الاسم والنوع مطلوبان'
            });
        }

        const [result] = await db.query(
            `UPDATE pets SET 
                name = ?, species = ?, breed = ?, age = ?, gender = ?,
                weight = ?, color = ?, image = ?, microchip_id = ?,
                blood_type = ?, distinguishing_marks = ?, vaccinated = ?,
                health_status = ?
            WHERE id = ?`,
            [
                name, species, breed || null, age || null, gender || 'male',
                weight || null, color || null, image || null, microchipId || null,
                bloodType || null, distinguishingMarks || notes || null,
                vaccinated || false, healthStatus || 'healthy', id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'الحيوان غير موجود' });
        }

        const [updatedPet] = await db.query('SELECT * FROM pets WHERE id = ?', [id]);
        res.json(updatedPet[0]);
    } catch (error) {
        console.error('Error updating pet:', error);
        res.status(500).json({
            message: 'خطأ في تحديث البيانات',
            error: error.message
        });
    }
};

// حذف حيوان
const deletePet = async (req, res) => {
    try {
        const { id } = req.params;

        // حذف السجلات المرتبطة أولاً
        await db.query('DELETE FROM medical_conditions WHERE pet_id = ?', [id]);
        await db.query('DELETE FROM allergies WHERE pet_id = ?', [id]);
        await db.query('DELETE FROM surgeries WHERE pet_id = ?', [id]);
        await db.query('DELETE FROM vaccinations WHERE pet_id = ?', [id]);
        await db.query('DELETE FROM appointments WHERE pet_id = ?', [id]);

        // حذف الحيوان
        const [result] = await db.query('DELETE FROM pets WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'الحيوان غير موجود' });
        }

        res.json({ message: 'تم حذف الحيوان بنجاح' });
    } catch (error) {
        console.error('Error deleting pet:', error);
        res.status(500).json({
            message: 'خطأ في حذف الحيوان',
            error: error.message
        });
    }
};

module.exports = {
    getAllPets,
    getPetById,
    createPet,
    updatePet,
    deletePet
};
