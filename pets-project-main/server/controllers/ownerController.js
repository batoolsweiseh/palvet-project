const db = require('../config/db');

exports.getAllOwners = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM owners');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching owners:', error);
        res.status(500).json({ message: 'Error fetching owners' });
    }
};

exports.getOwnerById = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM owners WHERE id = ?', [req.params.id]);
        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.status(404).json({ message: 'Owner not found' });
        }
    } catch (error) {
        console.error('Error fetching owner:', error);
        res.status(500).json({ message: 'Error fetching owner' });
    }
};

exports.createOwner = async (req, res) => {
    const { name, email, phone } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO owners (name, email, phone) VALUES (?, ?, ?)',
            [name, email, phone]
        );
        const [newOwner] = await db.query('SELECT * FROM owners WHERE id = ?', [result.insertId]);
        res.status(201).json(newOwner[0]);
    } catch (error) {
        console.error('Error creating owner:', error);
        res.status(500).json({ message: 'Error creating owner' });
    }
};

exports.updateOwner = async (req, res) => {
    const { name, email, phone } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE owners SET name = ?, email = ?, phone = ? WHERE id = ?',
            [name, email, phone, req.params.id]
        );
        if (result.affectedRows > 0) {
            const [updatedOwner] = await db.query('SELECT * FROM owners WHERE id = ?', [req.params.id]);
            res.json(updatedOwner[0]);
        } else {
            res.status(404).json({ message: 'Owner not found' });
        }
    } catch (error) {
        console.error('Error updating owner:', error);
        res.status(500).json({ message: 'Error updating owner' });
    }
};

exports.deleteOwner = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM owners WHERE id = ?', [req.params.id]);
        if (result.affectedRows > 0) {
            res.json({ message: 'Owner deleted successfully' });
        } else {
            res.status(404).json({ message: 'Owner not found' });
        }
    } catch (error) {
        console.error('Error deleting owner:', error);
        res.status(500).json({ message: 'Error deleting owner' });
    }
};
