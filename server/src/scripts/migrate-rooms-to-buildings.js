/**
 * Migration Script: Rooms to Buildings
 *
 * This script migrates rooms from the old `building` (string) field
 * to the new `buildingId` (ObjectId reference) pattern.
 *
 * What it does:
 * 1. Finds all unique building names in existing rooms
 * 2. Creates a Building document for each unique name
 * 3. Updates all rooms with buildingId, buildingCode, buildingName
 * 4. Removes the old `building` field
 *
 * Usage:
 *   cd server
 *   node src/scripts/migrate-rooms-to-buildings.js
 */

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import Room from '../models/Room.js';
import Building from '../models/Building.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';

async function migrate() {
  console.log('\n🚀 Starting Rooms → Buildings Migration\n');
  console.log('=' .repeat(50));

  try {
    // Connect to MongoDB
    console.log('\n📦 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Step 1: Find all unique building names in rooms (using raw collection to see old fields)
    console.log('\n📊 Step 1: Finding unique building names in rooms...');
    const roomsCollection = mongoose.connection.db.collection('rooms');
    const rooms = await roomsCollection.find({ building: { $exists: true, $ne: null } }).toArray();

    const uniqueBuildings = [...new Set(rooms.map(r => r.building).filter(Boolean))];
    console.log(`   Found ${uniqueBuildings.length} unique building name(s): ${uniqueBuildings.join(', ')}`);

    if (uniqueBuildings.length === 0) {
      console.log('\n⚠️  No rooms with old building field found. Nothing to migrate.');
      await mongoose.disconnect();
      return;
    }

    // Step 2: Check existing buildings
    console.log('\n📊 Step 2: Checking existing buildings...');
    const existingBuildings = await Building.find({});
    console.log(`   Found ${existingBuildings.length} existing building(s) in database`);

    // Create a map of building name/code to building document
    const buildingMap = {};
    for (const building of existingBuildings) {
      buildingMap[building.name] = building;
      if (building.code) {
        buildingMap[building.code] = building;
      }
    }

    // Step 3: Create missing buildings
    console.log('\n📊 Step 3: Creating missing buildings...');
    let createdCount = 0;

    for (const buildingName of uniqueBuildings) {
      if (!buildingMap[buildingName]) {
        // Create new building
        const newBuilding = new Building({
          name: buildingName,
          code: buildingName.toUpperCase().replace(/\s+/g, '-').substring(0, 10),
          active: true,
          floors: [
            { id: 'floor-rdc', number: 0, name: 'RDC' },
            { id: 'floor-1', number: 1, name: '1er etage' },
          ],
        });
        await newBuilding.save();
        buildingMap[buildingName] = newBuilding;
        console.log(`   ✅ Created building: "${buildingName}" (${newBuilding._id})`);
        createdCount++;
      } else {
        console.log(`   ⏭️  Building "${buildingName}" already exists`);
      }
    }

    console.log(`   Created ${createdCount} new building(s)`);

    // Step 4: Update rooms with buildingId
    console.log('\n📊 Step 4: Updating rooms with buildingId...');
    let updatedCount = 0;
    let skippedCount = 0;

    for (const room of rooms) {
      const oldBuildingName = room.building;

      // Skip if already has buildingId
      if (room.buildingId) {
        console.log(`   ⏭️  Room "${room.name}" already has buildingId`);
        skippedCount++;
        continue;
      }

      const building = buildingMap[oldBuildingName];
      if (!building) {
        console.log(`   ❌ No building found for room "${room.name}" (building: ${oldBuildingName})`);
        continue;
      }

      // Update room using raw collection
      await roomsCollection.updateOne(
        { _id: room._id },
        {
          $set: {
            buildingId: building._id,
            buildingCode: building.code,
            buildingName: building.name,
          },
          $unset: {
            building: 1, // Remove old field
          },
        }
      );

      console.log(`   ✅ Updated room "${room.name}" → building "${building.name}" (${building._id})`);
      updatedCount++;
    }

    // Step 5: Summary
    console.log('\n' + '=' .repeat(50));
    console.log('📋 Migration Summary:');
    console.log(`   - Buildings created: ${createdCount}`);
    console.log(`   - Rooms updated: ${updatedCount}`);
    console.log(`   - Rooms skipped (already migrated): ${skippedCount}`);
    console.log('=' .repeat(50));

    // Verify
    console.log('\n🔍 Verification:');
    const roomsWithOldField = await roomsCollection.countDocuments({ building: { $exists: true } });
    const roomsWithNewField = await roomsCollection.countDocuments({ buildingId: { $exists: true } });
    console.log(`   - Rooms with old 'building' field: ${roomsWithOldField}`);
    console.log(`   - Rooms with new 'buildingId' field: ${roomsWithNewField}`);

    if (roomsWithOldField === 0) {
      console.log('\n✅ Migration completed successfully!');
    } else {
      console.log('\n⚠️  Some rooms still have the old building field. Please check manually.');
    }

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n📦 Disconnected from MongoDB\n');
  }
}

// Run migration
migrate();
