import { api } from '../utils/api';
import { supabase } from '../utils/supabase';

// Mock Supabase
jest.mock('../utils/supabase', () => ({
  supabase: {
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: { name: 'Test' }, error: null })
  }
}));

describe('API Utility', () => {
  test('api.from should call supabase.from', () => {
    api.from('products');
    expect(supabase.from).toHaveBeenCalledWith('products');
  });

  test('getImageUrl should handle supabase URLs correctly', () => {
    const url = 'https://xyz.supabase.co/storage/v1/object/public/images/test.jpg';
    expect(api.getImageUrl(url)).toBe(url);
  });

  test('getImageUrl should handle relative paths correctly', () => {
    expect(api.getImageUrl('test.jpg')).toContain('/pets-project/php-backend/uploads/test.jpg');
  });
});
