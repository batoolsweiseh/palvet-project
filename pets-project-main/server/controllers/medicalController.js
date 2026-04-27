const db = require('../config/db');

// Helper to structure the response to match frontend expectations
const formatMedicalRecord = (pet, conditions, allergies, surgeries, vaccinations) => {
    return {
        basicInfo: {
            microchipId: pet.microchip_id || '',
            bloodType: pet.blood_type || '',
            weight: pet.weight || '',
            color: pet.color || '',
            distinguishingMarks: pet.distinguishing_marks || ''
        },
        medicalHistory: {
            conditions: conditions || [],
            allergies: allergies || [],
            surgeries: surgeries || []
        },
        vaccinations: vaccinations || [],
        medications: [], // Placeholder
        clinicVisits: [], // Placeholder
        labResults: [] // Placeholder
    };
};

exports.getRecordByPetId = async (req, res) => {
    const petId = req.params.petId;
    try {
        // Get Pet Basic Info
        const [pets] = await db.query('SELECT * FROM pets WHERE id = ?', [petId]);
        if (pets.length === 0) {
            // If pet doesn't exist, return empty structure or error. 
            // Frontend expects a record structure even if empty.
            return res.json(formatMedicalRecord({}, [], [], [], []));
        }
        const pet = pets[0];

        // Get Related Data
        const [conditions] = await db.query('SELECT * FROM medical_conditions WHERE pet_id = ?', [petId]);
        const [allergies] = await db.query('SELECT * FROM allergies WHERE pet_id = ?', [petId]);
        const [surgeries] = await db.query('SELECT * FROM surgeries WHERE pet_id = ?', [petId]);
        const [vaccinations] = await db.query('SELECT * FROM vaccinations WHERE pet_id = ?', [petId]);

        // Map DB fields to Frontend fields if necessary
        // Frontend expects: diagnosedDate (camelCase), DB has diagnosed_date (snake_case)
        // We can map them here.

        const mappedConditions = conditions.map(c => ({
            id: c.id, name: c.name, diagnosedDate: c.diagnosed_date
        }));

        const mappedVaccinations = vaccinations.map(v => ({
            id: v.id, name: v.name, date: v.date, nextDue: v.next_due, vet: v.vet, notes: v.notes
        }));

        res.json(formatMedicalRecord(pet, mappedConditions, allergies, surgeries, mappedVaccinations));

    } catch (error) {
        console.error('Error fetching medical record:', error);
        res.status(500).json({ message: 'Error fetching medical record' });
    }
};

exports.saveRecord = async (req, res) => {
    const petId = req.params.petId;
    const { basicInfo, medicalHistory, vaccinations } = req.body;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Update Basic Info in Pets table
        if (basicInfo) {
            await connection.query(`
                UPDATE pets SET 
                    microchip_id = ?, blood_type = ?, weight = ?, color = ?, distinguishing_marks = ?
                WHERE id = ?
            `, [
                basicInfo.microchipId, basicInfo.bloodType, basicInfo.weight,
                basicInfo.color, basicInfo.distinguishingMarks, petId
            ]);
        }

        // 2. Update Medical History (Conditions)
        // Strategy: Delete all and re-insert, or upsert. 
        // For simplicity and to handle deletions, let's delete existing and re-insert current list.
        // Ideally we should diff, but this is safer for consistency if list is small.

        if (medicalHistory) {
            // Conditions
            await connection.query('DELETE FROM medical_conditions WHERE pet_id = ?', [petId]);
            if (medicalHistory.conditions && medicalHistory.conditions.length > 0) {
                const conditionValues = medicalHistory.conditions.map(c => [
                    c.id || Date.now(), // Ensure ID
                    petId,
                    c.name,
                    c.diagnosedDate
                ]);
                await connection.query(
                    'INSERT INTO medical_conditions (id, pet_id, name, diagnosed_date) VALUES ?',
                    [conditionValues]
                );
            }

            // Allergies
            await connection.query('DELETE FROM allergies WHERE pet_id = ?', [petId]);
            if (medicalHistory.allergies && medicalHistory.allergies.length > 0) {
                const allergyValues = medicalHistory.allergies.map(a => [
                    a.id || Date.now(),
                    petId,
                    a.name,
                    a.severity
                ]);
                await connection.query(
                    'INSERT INTO allergies (id, pet_id, name, severity) VALUES ?',
                    [allergyValues]
                );
            }

            // Surgeries
            await connection.query('DELETE FROM surgeries WHERE pet_id = ?', [petId]);
            if (medicalHistory.surgeries && medicalHistory.surgeries.length > 0) {
                const surgeryValues = medicalHistory.surgeries.map(s => [
                    s.id || Date.now(),
                    petId,
                    s.name,
                    s.date,
                    s.notes
                ]);
                await connection.query(
                    'INSERT INTO surgeries (id, pet_id, name, date, notes) VALUES ?',
                    [surgeryValues]
                );
            }
        }

        // 3. Update Vaccinations
        if (vaccinations) {
            await connection.query('DELETE FROM vaccinations WHERE pet_id = ?', [petId]);
            if (vaccinations.length > 0) {
                const vaccineValues = vaccinations.map(v => [
                    v.id || Date.now(),
                    petId,
                    v.name,
                    v.date,
                    v.nextDue,
                    v.vet,
                    v.notes
                ]);
                await connection.query(
                    'INSERT INTO vaccinations (id, pet_id, name, date, next_due, vet, notes) VALUES ?',
                    [vaccineValues]
                );
            }
        }

        await connection.commit();

        // Return updated record
        // For efficiency, we could construct it from input, but let's fetch fresh to be sure
        // Or just return success message.
        res.json({ message: 'Medical record saved successfully' });

    } catch (error) {
        await connection.rollback();
        console.error('Error saving medical record:', error);
        res.status(500).json({ message: 'Error saving medical record' });
    } finally {
        connection.release();
    }
};

exports.deleteRecord = async (req, res) => {
    // This might mean clearing all medical history, or deleting the pet?
    // The requirement says "Delete medical record".
    // Let's clear the medical tables for this pet.
    const petId = req.params.petId;
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        await connection.query('DELETE FROM medical_conditions WHERE pet_id = ?', [petId]);
        await connection.query('DELETE FROM allergies WHERE pet_id = ?', [petId]);
        await connection.query('DELETE FROM surgeries WHERE pet_id = ?', [petId]);
        await connection.query('DELETE FROM vaccinations WHERE pet_id = ?', [petId]);

        // Also clear basic info in pets table? Or leave it?
        // "Basic Info" is part of the record in the UI.
        await connection.query(`
            UPDATE pets SET 
                microchip_id = NULL, blood_type = NULL, weight = NULL, color = NULL, distinguishing_marks = NULL
            WHERE id = ?
        `, [petId]);

        await connection.commit();
        res.json({ message: 'Medical record deleted successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Error deleting medical record:', error);
        res.status(500).json({ message: 'Error deleting medical record' });
    } finally {
        connection.release();
    }
};
