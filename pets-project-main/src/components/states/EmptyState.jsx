// components/pets/empty-state.jsx
import { User } from 'lucide-react';
import Button from '../ui/button';

export const EmptyState = ({ onClearFilters }) => {
  return (
    <div className="text-center py-12">
      <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-gray-900 mb-2">No pets found</h3>
      <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
      <Button onClick={onClearFilters}>
        Clear Filters
      </Button>
    </div>
  );
};
