INSERT INTO store_ads (clinic_id, title, image_url, link, status) 
VALUES (
    (SELECT id FROM clinics LIMIT 1),
    'Special Discount on Vaccinations',
    'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=1200&h=400&fit=crop',
    '#',
    'active'
);
