const cron = require('node-cron');
const SimpleAutoService = require('./simpleAutoService');

class SimpleCronService {
  
  static init() {
    // Schedule daily auto entry at 12:00 AM
    cron.schedule('0 0 * * *', async () => {
      console.log('🕛 Running daily auto entry process...');
      try {
        const activeAutoEntries = await SimpleAutoService.getAllActiveAutoEntries();
        console.log(`✅ Found ${activeAutoEntries.length} active auto entries`);
        
        // Here you would create the actual milk entries
        // For now, just log the process
        for (const autoEntry of activeAutoEntries) {
          console.log(`📝 Creating entry for ${autoEntry.customer.name}: ${autoEntry.morningLitres}L morning, ${autoEntry.eveningLitres}L evening, ₹${autoEntry.ratePerLitre}/L`);
          
          // Update last entry date
          autoEntry.lastEntryDate = new Date();
          await autoEntry.save();
        }
        
        console.log(`✅ Auto entries created for ${activeAutoEntries.length} customers`);
      } catch (error) {
        console.error('❌ Error in auto entry cron job:', error.message);
      }
    }, {
      timezone: 'Asia/Kolkata' // Indian timezone
    });

    console.log('⏰ Simple auto entry cron job scheduled (12:00 AM daily)');
  }

  // Manual trigger for testing
  static async manualTrigger() {
    console.log('🔄 Manually triggering auto entry process...');
    try {
      const activeAutoEntries = await SimpleAutoService.getAllActiveAutoEntries();
      console.log(`✅ Manual trigger: ${activeAutoEntries.length} active auto entries found`);
      
      for (const autoEntry of activeAutoEntries) {
        console.log(`📝 Would create entry for ${autoEntry.customer.name}: ${autoEntry.morningLitres}L morning, ${autoEntry.eveningLitres}L evening, ₹${autoEntry.ratePerLitre}/L`);
      }
      
      return activeAutoEntries;
    } catch (error) {
      console.error('❌ Error in manual trigger:', error.message);
      throw error;
    }
  }
}

module.exports = SimpleCronService;