import mongoose from 'mongoose';
try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  console.log('MongoDB connected:', mongoose.connection.name);
  const rows = [
    ['Skyline Residency', 'Apartment', 'Residential', 'Sector 1, Greater Noida West', '3 BHK', '1450 sq ft', 'Ready to Move', 'Resale'],
    ['Garden Heights', 'Flat', 'Residential', 'Sector Pi, Greater Noida', '2 BHK', '1100 sq ft', 'Under Construction', 'New Project'],
    ['Central Square', 'Shop', 'Commercial', 'Knowledge Park, Greater Noida', '', '400 sq ft', 'Under Construction', 'New Project'],
    ['Green Villas', 'Villa', 'Residential', 'Sector Omega, Greater Noida', '4 BHK', '2600 sq ft', 'Ready to Move', 'Resale'],
    ['Techzone Offices', 'Office', 'Commercial', 'Techzone 4, Greater Noida', '', '850 sq ft', 'Ready to Move', 'Rental'],
    ['Lakeview Towers', 'Apartment', 'Residential', 'Sector 10, Greater Noida West', '3 BHK', '1650 sq ft', 'Under Construction', 'New Project']
  ];
  for (const [i, [name, propertyType, category, location, bhk, area, possession, listing]] of rows.entries()) {
    const propertyId = `DEMO-${i + 1}`;
    await mongoose.connection.collection('properties').updateOne({ propertyId }, { $setOnInsert: {
      propertyId, title: `${name} (Sample)`, slug: `sample-${i + 1}`, propertyType, category, location, city: 'Greater Noida', state: 'Uttar Pradesh',
      bhk, area, possession, listing, price: null, priceLabel: 'Price on Request', featured: 'Yes', status: 'Published',
      short: 'Sample listing for preview. Replace with a verified property.', images: [`/demo-${(i % 3) + 1}.jpg`], createdAt: new Date(), updatedAt: new Date()
    } }, { upsert: true });
  }
  console.log('6 sample properties ready. Delete them from /admin before launch.');
} catch (e) {
  console.error('Could not connect. Check MONGODB_URI in .env.local and Atlas Network Access.\n', e.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
