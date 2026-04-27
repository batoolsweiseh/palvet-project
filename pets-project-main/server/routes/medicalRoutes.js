const express = require('express');
const router = express.Router();
const medicalController = require('../controllers/medicalController');

router.get('/:petId', medicalController.getRecordByPetId);
router.post('/:petId', medicalController.saveRecord);
router.delete('/:petId', medicalController.deleteRecord);

module.exports = router;
