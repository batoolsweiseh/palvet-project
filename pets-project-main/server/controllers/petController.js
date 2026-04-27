const db = require('../config/db');

exports.getAllPets = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM pets ORDER BY added_date DESC');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching pets:', error);
        res.status(500).json({ message: 'Error fetching pets' });
    }
};

exports.getPetById = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM pets WHERE id = ?', [req.params.id]);
        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.status(404).json({ message: 'Pet not found' });
        }
    } catch (error) {
        console.error('Error fetching pet:', error);
        res.status(500).json({ message: 'Error fetching pet' });
    }
};

exports.createPet = async (req, res) => {
    const {
        name, species, breed, age, gender, weight, image,
        microchipId, bloodType, color, distinguishingMarks
    } = req.body;

    // Frontend sends camelCase, DB expects snake_case for some fields if we mapped them strictly, 
    // but our table has mixed naming or we need to map.
    // Let's check schema: microchip_id, blood_type, distinguishing_marks.

    // Also need owner_id. For now, hardcode to 1 (first dummy owner) or get from auth if available.
    // Since no auth yet, default to 1.
    const ownerId = 1;
    const id = Date.now(); // Using timestamp as ID to match frontend behavior
    const addedDate = new Date().toLocaleDateString('ar-EG');

    try {
        const query = `
            INSERT INTO pets (
                id, owner_id, name, species, breed, age, gender, weight, image, added_date,
                microchip_id, blood_type, color, distinguishing_marks
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await db.query(query, [
            id, ownerId, name, species, breed, age, gender, weight, image, addedDate,
            microchipId, bloodType, color, distinguishingMarks
        ]);

        const [newPet] = await db.query('SELECT * FROM pets WHERE id = ?', [id]);
        res.status(201).json(newPet[0]);
    } catch (error) {
        console.error('Error creating pet:', error);
        res.status(500).json({ message: 'Error creating pet' });
    }
};

exports.updatePet = async (req, res) => {
    const {
        name, species, breed, age, gender, weight, image,
        microchipId, bloodType, color, distinguishingMarks
    } = req.body;

    try {
        // Build dynamic query or just update all fields
        const query = `
            UPDATE pets SET 
                name = ?, species = ?, breed = ?, age = ?, gender = ?, weight = ?, image = ?,
                microchip_id = ?, blood_type = ?, color = ?, distinguishing_marks = ?
            WHERE id = ?
        `;

        const [result] = await db.query(query, [
            name, species, breed, age, gender, weight, image,
            microchipId, bloodType, color, distinguishingMarks,
            req.params.id
        ]);

        if (result.affectedRows > 0) {
            const [updatedPet] = await db.query('SELECT * FROM pets WHERE id = ?', [req.params.id]);
            res.json(updatedPet[0]);
        } else {
            res.status(404).json({ message: 'Pet not found' });
        }
    } catch (error) {
        console.error('Error updating pet:', error);
        res.status(500).json({ message: 'Error updating pet' });
    }
};

exports.deletePet = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM pets WHERE id = ?', [req.params.id]);
        if (result.affectedRows > 0) {
            res.json({ message: 'Pet deleted successfully' });
        } else {
            res.status(404).json({ message: 'Pet not found' });
        }
    } catch (error) {
        console.error('Error deleting pet:', error);
        res.status(500).json({ message: 'Error deleting pet' });
    }
};
