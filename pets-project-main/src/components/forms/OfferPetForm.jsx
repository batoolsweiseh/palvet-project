// components/forms/offer-pet-form.jsx
import { useState } from 'react';
import { Modal } from '../ui/Modal';
import Button from '../ui/button';
import { InputField } from './input-field';
import { TextAreaField } from './text-area-field';

export const OfferPetForm = ({ isOpen, onClose, onSubmit, isSubmitting }) => {
  const [form, setForm] = useState({
    petName: '',
    petType: 'Dog',
    breed: '',
    age: '',
    gender: 'Male',
    location: '',
    description: '',
    contactName: '',
    contactEmail: '',
    contactPhone: ''
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.petName.trim()) {
      newErrors.petName = 'Pet name is required';
    }
    
    if (!form.breed.trim()) {
      newErrors.breed = 'Breed is required';
    }
    
    if (!form.age || form.age < 0) {
      newErrors.age = 'Valid age is required';
    }
    
    if (!form.location.trim()) {
      newErrors.location = 'Location is required';
    }
    
    if (!form.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (!form.contactName.trim()) {
      newErrors.contactName = 'Contact name is required';
    }
    
    if (!form.contactEmail.trim()) {
      newErrors.contactEmail = 'Contact email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.contactEmail)) {
      newErrors.contactEmail = 'Email is invalid';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(form);
      setForm({
        petName: '',
        petType: 'Dog',
        breed: '',
        age: '',
        gender: 'Male',
        location: '',
        description: '',
        contactName: '',
        contactEmail: '',
        contactPhone: ''
      });
    }
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Offer Pet for Adoption">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Pet Name"
            value={form.petName}
            onChange={(e) => handleChange('petName', e.target.value)}
            error={errors.petName}
            placeholder="Enter pet's name"
            required
          />
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pet Type <span className="text-red-500">*</span>
            </label>
            <select
              value={form.petType}
              onChange={(e) => handleChange('petType', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        
        <InputField
          label="Breed"
          value={form.breed}
          onChange={(e) => handleChange('breed', e.target.value)}
          error={errors.breed}
          placeholder="Enter breed"
          required
        />
        
        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Age (years)"
            type="number"
            value={form.age}
            onChange={(e) => handleChange('age', e.target.value)}
            error={errors.age}
            placeholder="Age"
            required
          />
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender <span className="text-red-500">*</span>
            </label>
            <select
              value={form.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>
        
        <InputField
          label="Location"
          value={form.location}
          onChange={(e) => handleChange('location', e.target.value)}
          error={errors.location}
          placeholder="Enter your location"
          required
        />
        
        <TextAreaField
          label="Pet Description"
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          error={errors.description}
          placeholder="Describe the pet's personality, habits, special needs, etc."
          required
        />
        
        <div className="border-t pt-4 mt-4">
          <h4 className="font-semibold text-gray-900 mb-4">Contact Information</h4>
          
          <InputField
            label="Your Name"
            value={form.contactName}
            onChange={(e) => handleChange('contactName', e.target.value)}
            error={errors.contactName}
            placeholder="Enter your name"
            required
          />
          
          <InputField
            label="Your Email"
            type="email"
            value={form.contactEmail}
            onChange={(e) => handleChange('contactEmail', e.target.value)}
            error={errors.contactEmail}
            placeholder="Enter your email"
            required
          />
          
          <InputField
            label="Your Phone (Optional)"
            type="tel"
            value={form.contactPhone}
            onChange={(e) => handleChange('contactPhone', e.target.value)}
            placeholder="Enter your phone number"
          />
        </div>
        
        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Offer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
