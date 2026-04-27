const express = require('express');
const router = express.Router();
const {
    getAllPets,
    getPetById,
    createPet,
    updatePet,
    deletePet
} = require('../controllers/petsController');

// Routes
router.get('/', getAllPets);           // GET /api/pets
router.get('/:id', getPetById);        // GET /api/pets/:id
router.post('/', createPet);           // POST /api/pets
router.put('/:id', updatePet);         // PUT /api/pets/:id
router.delete('/:id', deletePet);      // DELETE /api/pets/:id

module.exports = router;
