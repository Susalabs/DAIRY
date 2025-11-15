const CustomerAuto = require('../models/CustomerAuto');

class SimpleAutoService {
  
  // Start auto entry for customer
  static async startAutoEntry(customerId, morningLitres, eveningLitres, ratePerLitre) {
    try {
      const autoEntry = await CustomerAuto.findOneAndUpdate(
        { customer: customerId },
        {
          customer: customerId,
          autoEnabled: true,
          morningLitres: morningLitres || 0,
          eveningLitres: eveningLitres || 0,
          ratePerLitre: ratePerLitre || 60,
          lastEntryDate: null
        },
        { upsert: true, new: true }
      );

      return autoEntry;
    } catch (error) {
      throw error;
    }
  }

  // Stop auto entry for customer
  static async stopAutoEntry(customerId) {
    try {
      const autoEntry = await CustomerAuto.findOneAndUpdate(
        { customer: customerId },
        {
          autoEnabled: false
        },
        { new: true }
      );

      if (!autoEntry) {
        throw new Error('Auto entry not found for this customer');
      }

      return autoEntry;
    } catch (error) {
      throw error;
    }
  }

  // Get auto entry status
  static async getAutoStatus(customerId) {
    try {
      const autoEntry = await CustomerAuto.findOne({ 
        customer: customerId 
      });

      if (!autoEntry) {
        return {
          autoEnabled: false,
          morningLitres: 0,
          eveningLitres: 0,
          ratePerLitre: 60
        };
      }

      return {
        autoEnabled: autoEntry.autoEnabled,
        morningLitres: autoEntry.morningLitres,
        eveningLitres: autoEntry.eveningLitres,
        ratePerLitre: autoEntry.ratePerLitre,
        lastEntryDate: autoEntry.lastEntryDate
      };
    } catch (error) {
      throw error;
    }
  }

  // Mark today as absent
  static async markAbsentToday(customerId) {
    try {
      const autoEntry = await CustomerAuto.findOne({ 
        customer: customerId,
        autoEnabled: true 
      });

      if (!autoEntry) {
        throw new Error('Auto entry not enabled for this customer');
      }

      // Update last entry date to today so it skips today
      autoEntry.lastEntryDate = new Date();
      await autoEntry.save();

      return autoEntry;
    } catch (error) {
      throw error;
    }
  }

  // Get all active auto entries
  static async getAllActiveAutoEntries() {
    try {
      const autoEntries = await CustomerAuto.find({
        autoEnabled: true
      }).populate('customer');

      return autoEntries;
    } catch (error) {
      throw error;
    }
  }

  // Get calendar data for customer
  static async getCalendarData(customerId, year, month) {
    try {
      const autoEntry = await this.getAutoStatus(customerId);
      
      if (!autoEntry.autoEnabled) {
        return {
          autoEnabled: false,
          monthlyStats: { totalLitres: 0, totalAmount: 0, presentDays: 0, absentDays: 0, totalDays: 0 }
        };
      }

      // Calculate date range for the month
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0); // Last day of month
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Generate daily entries for ALL dates in the month
      let totalLitres = 0;
      let totalAmount = 0;
      let presentDays = 0;
      let absentDays = 0;

      // If lastEntryDate exists, create entry for that date (absent)
      if (autoEntry.lastEntryDate) {
        const lastEntryDate = new Date(autoEntry.lastEntryDate);
        lastEntryDate.setHours(0, 0, 0, 0);
        
        // Check if lastEntryDate is within the requested month
        if (lastEntryDate >= startDate && lastEntryDate <= endDate) {
          absentDays++;
        }
      }

      // For today, show present entry (unless it's already marked as absent)
      if (today >= startDate && today <= endDate) {
        const isTodayAbsent = autoEntry.lastEntryDate && 
          today.getTime() === new Date(autoEntry.lastEntryDate).setHours(0, 0, 0, 0);
        
        if (!isTodayAbsent) {
          const morningLitres = autoEntry.morningLitres;
          const eveningLitres = autoEntry.eveningLitres;
          const dayLitres = morningLitres + eveningLitres;
          const dayAmount = dayLitres * autoEntry.ratePerLitre;

          totalLitres += dayLitres;
          totalAmount += dayAmount;
          presentDays++;
        }
      }

      const monthlyStats = {
        totalLitres,
        totalAmount,
        presentDays,
        absentDays,
        totalDays: presentDays + absentDays
      };

      return {
        autoEnabled: true,
        monthlyStats
      };

    } catch (error) {
      throw error;
    }
  }
}

module.exports = SimpleAutoService;