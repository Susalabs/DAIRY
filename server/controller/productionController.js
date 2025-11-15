const Animal = require('../models/Animal');
const Production = require('../models/Production');

// Create new animal
exports.createAnimal = async (req, res) => {
  try {
    const { name, type, tagNumber, breed, age, purchaseDate, status, notes } = req.body;
    
    if (!name || !type || !tagNumber) {
      return res.status(400).json({ message: 'name, type, and tagNumber are required' });
    }

    const animal = new Animal({
      name,
      type,
      tagNumber,
      breed,
      age,
      purchaseDate,
      status,
      notes
    });

    await animal.save();
    res.status(201).json({ message: 'Animal created successfully', animal });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Tag number already exists' });
    }
    res.status(500).json({ message: err.message });
  }
};

// Get all animals
exports.getAnimals = async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    
    if (type) filter.type = type;
    if (status) filter.status = status;

    const animals = await Animal.find(filter).sort({ name: 1 });
    res.json(animals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single animal
exports.getAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ message: 'Animal not found' });
    }
    res.json(animal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update animal
exports.updateAnimal = async (req, res) => {
  try {
    const animal = await Animal.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!animal) {
      return res.status(404).json({ message: 'Animal not found' });
    }
    
    res.json({ message: 'Animal updated successfully', animal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete animal
exports.deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findByIdAndDelete(req.params.id);
    if (!animal) {
      return res.status(404).json({ message: 'Animal not found' });
    }
    res.json({ message: 'Animal deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add production entry
exports.addProduction = async (req, res) => {
  try {
    const { animalId, date, morningLitres = 0, eveningLitres = 0, absent = false, notes } = req.body;
    
    if (!animalId || !date) {
      return res.status(400).json({ message: 'animalId and date are required' });
    }

    // Check if animal exists
    const animal = await Animal.findById(animalId);
    if (!animal) {
      return res.status(404).json({ message: 'Animal not found' });
    }

    const productionDate = new Date(date);
    productionDate.setHours(0, 0, 0, 0);

    const production = new Production({
      animal: animalId,
      date: productionDate,
      morningLitres,
      eveningLitres,
      absent,
      notes
    });

    await production.save();
    res.status(201).json({ message: 'Production entry added successfully', production });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Production entry for this date already exists' });
    }
    res.status(500).json({ message: err.message });
  }
};

// Update production entry
exports.updateProduction = async (req, res) => {
  try {
    const { morningLitres, eveningLitres, absent, notes } = req.body;
    
    const production = await Production.findByIdAndUpdate(
      req.params.id,
      { morningLitres, eveningLitres, absent, notes },
      { new: true, runValidators: true }
    );
    
    if (!production) {
      return res.status(404).json({ message: 'Production entry not found' });
    }
    
    res.json({ message: 'Production entry updated successfully', production });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get production entries
exports.getProduction = async (req, res) => {
  try {
    const { animalId, from, to, type } = req.query;
    const filter = {};
    
    if (animalId) filter.animal = animalId;
    if (from || to) filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);

    let query = Production.find(filter).populate('animal').sort({ date: -1 });
    
    if (type) {
      query = query.populate({
        path: 'animal',
        match: { type }
      });
    }

    const entries = await query;
    
    // Filter out entries where animal didn't match the type filter
    const filteredEntries = type ? entries.filter(entry => entry.animal) : entries;
    
    res.json(filteredEntries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get production statistics
exports.getProductionStats = async (req, res) => {
  try {
    const { from, to, type } = req.query;
    const dateFilter = {};
    
    if (from) dateFilter.$gte = new Date(from);
    if (to) dateFilter.$lte = new Date(to);

    const matchStage = {
      date: Object.keys(dateFilter).length ? dateFilter : { $exists: true }
    };

    if (type) {
      matchStage['animal.type'] = type;
    }

    const stats = await Production.aggregate([
      {
        $lookup: {
          from: 'animals',
          localField: 'animal',
          foreignField: '_id',
          as: 'animalData'
        }
      },
      {
        $unwind: '$animalData'
      },
      {
        $match: matchStage
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            type: '$animalData.type'
          },
          totalMorning: { $sum: '$morningLitres' },
          totalEvening: { $sum: '$eveningLitres' },
          totalLitres: { $sum: '$totalLitres' },
          animalCount: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.date',
          dailyTotal: { $sum: '$totalLitres' },
          animals: {
            $push: {
              type: '$_id.type',
              morning: '$totalMorning',
              evening: '$totalEvening',
              total: '$totalLitres',
              count: '$animalCount'
            }
          }
        }
      },
      {
        $sort: { _id: -1 }
      }
    ]);

    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get monthly production summary
exports.getMonthlySummary = async (req, res) => {
  try {
    const { year, month, type } = req.query;
    
    const startDate = new Date(year || new Date().getFullYear(), month ? month - 1 : new Date().getMonth(), 1);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);

    const matchStage = {
      date: { $gte: startDate, $lte: endDate }
    };

    if (type) {
      matchStage['animal.type'] = type;
    }

    const summary = await Production.aggregate([
      {
        $lookup: {
          from: 'animals',
          localField: 'animal',
          foreignField: '_id',
          as: 'animalData'
        }
      },
      {
        $unwind: '$animalData'
      },
      {
        $match: matchStage
      },
      {
        $group: {
          _id: {
            type: '$animalData.type'
          },
          totalMorning: { $sum: '$morningLitres' },
          totalEvening: { $sum: '$eveningLitres' },
          totalLitres: { $sum: '$totalLitres' },
          animalCount: { $addToSet: '$animal' }
        }
      },
      {
        $project: {
          type: '$_id.type',
          totalMorning: 1,
          totalEvening: 1,
          totalLitres: 1,
          animalCount: { $size: '$animalCount' }
        }
      }
    ]);

    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};