// components/forms/adoption-form.jsx
import { useState } from 'react';
import { Modal } from '../ui/Modal';
import Button from '../ui/button';
import { InputField } from './InputField';
import { TextAreaField } from './TextAreaField';

export const AdoptionForm = ({ isOpen, onClose, pet, onSubmit, isSubmitting }) => {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    experience: '',
    message: ''
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    
    if (!form.address.trim()) {
      newErrors.address = 'Address is required';
    }
    
    if (!form.experience.trim()) {
      newErrors.experience = 'Please describe your experience with pets';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(form);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        experience: '',
        message: ''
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
    <Modal isOpen={isOpen} onClose={onClose} title={`Adopt ${pet?.name}`}>
      <form onSubmit={handleSubmit}>
        <InputField
          label="Full Name"
          value={form.fullName}
          onChange={(e) => handleChange('fullName', e.target.value)}
          error={errors.fullName}
          placeholder="Enter your full name"
          required
        />
        
        <InputField
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => handleChange('email', e.target.value)}
          error={errors.email}
          placeholder="Enter your email"
          required
        />
        
        <InputField
          label="Phone Number"
          type="tel"
          value={form.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          error={errors.phone}
          placeholder="Enter your phone number"
          required
        />
        
        <InputField
          label="Address"
          value={form.address}
          onChange={(e) => handleChange('address', e.target.value)}
          error={errors.address}
          placeholder="Enter your full address"
          required
        />
        
        <TextAreaField
          label="Pet Experience"
          value={form.experience}
          onChange={(e) => handleChange('experience', e.target.value)}
          error={errors.experience}
          placeholder="Tell us about your experience with pets"
          required
        />
        
        <TextAreaField
          label="Additional Message (Optional)"
          value={form.message}
          onChange={(e) => handleChange('message', e.target.value)}
          placeholder="Any additional information you'd like to share..."
        />
        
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
            {isSubmitting ? 'Submitting...' : 'Submit Application'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
