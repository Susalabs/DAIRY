const SimpleAutoService = require('../services/simpleAutoService');

// Start auto entry for customer
exports.startAutoEntry = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { morningLitres, eveningLitres, ratePerLitre } = req.body;

    const autoEntry = await SimpleAutoService.startAutoEntry(
      customerId, 
      morningLitres, 
      eveningLitres, 
      ratePerLitre
    );

    res.json({
      message: 'Auto entry started successfully',
      autoEntry
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Stop auto entry for customer
exports.stopAutoEntry = async (req, res) => {
  try {
    const { customerId } = req.params;

    const autoEntry = await SimpleAutoService.stopAutoEntry(customerId);

    res.json({
      message: 'Auto entry stopped successfully',
      autoEntry
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get auto entry status
exports.getAutoStatus = async (req, res) => {
  try {
    const { customerId } = req.params;

    const status = await SimpleAutoService.getAutoStatus(customerId);

    res.json(status);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark today as absent
exports.markAbsentToday = async (req, res) => {
  try {
    const { customerId } = req.params;

    const autoEntry = await SimpleAutoService.markAbsentToday(customerId);

    res.json({
      message: 'Customer marked as absent for today',
      autoEntry
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get calendar data for customer
// This will show ALL dates for the requested month with auto entry values
exports.getCalendarData = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { year, month } = req.query; // expect year and month from client

    if (!year || !month) {
      return res.status(400).json({ message: 'Year and month are required' });
    }

    const autoEntry = await SimpleAutoService.getAutoStatus(customerId);

    // If no auto doc found
    if (!autoEntry) {
      return res.status(404).json({ message: 'Auto settings not found for this customer' });
    }

    // If auto disabled, return minimal response
    if (!autoEntry.autoEnabled) {
      return res.json({
        autoEnabled: false,
        autoSettings: {
          morningLitres: autoEntry.morningLitres ?? 0,
          eveningLitres: autoEntry.eveningLitres ?? 0,
          ratePerLitre: autoEntry.ratePerLitre ?? 0
        },
        dailyEntries: [],
        monthlyStats: { totalLitres: 0, totalAmount: 0, presentDays: 0, absentDays: 0, totalDays: 0 }
      });
    }

    // Date range for requested month
    const startDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const endDate = new Date(parseInt(year, 10), parseInt(month, 10), 0); // last day of month

    // Prepare results
    const dailyEntries = [];
    let totalLitres = 0;
    let totalAmount = 0;
    let presentDays = 0;
    let absentDays = 0;

    // If lastEntryDate exists and falls in requested month -> mark that date as absent
    if (autoEntry.lastEntryDate) {
      const last = new Date(autoEntry.lastEntryDate);
      last.setHours(0, 0, 0, 0);
      if (last >= startDate && last <= endDate) {
        const dateStr = last.toISOString().split('T')[0];
        dailyEntries.push({
          date: dateStr,
          morningLitres: 0,
          eveningLitres: 0,
          totalLitres: 0,
          ratePerLitre: autoEntry.ratePerLitre ?? 0,
          amount: 0,
          absent: true
        });
        absentDays++;
      }
    }

    // Optionally add today's entry only if it falls in the requested month AND not marked absent
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (today >= startDate && today <= endDate) {
      const isTodayAbsent = autoEntry.lastEntryDate &&
        today.getTime() === (new Date(autoEntry.lastEntryDate).setHours(0,0,0,0));
      if (!isTodayAbsent) {
        const morning = autoEntry.morningLitres ?? 0;
        const evening = autoEntry.eveningLitres ?? 0;
        const dayLitres = morning + evening;
        const dayAmount = dayLitres * (autoEntry.ratePerLitre ?? 0);

        dailyEntries.push({
          date: today.toISOString().split('T')[0],
          morningLitres: morning,
          eveningLitres: evening,
          totalLitres: dayLitres,
          ratePerLitre: autoEntry.ratePerLitre ?? 0,
          amount: dayAmount,
          absent: false
        });

        totalLitres += dayLitres;
        totalAmount += dayAmount;
        presentDays++;
      }
    }

    // Sort by date ascending
    dailyEntries.sort((a, b) => a.date.localeCompare(b.date));

    const monthlyStats = {
      totalLitres,
      totalAmount,
      presentDays,
      absentDays,
      totalDays: dailyEntries.length
    };

    return res.json({
      autoEnabled: true,
      autoSettings: {
        morningLitres: autoEntry.morningLitres ?? 0,
        eveningLitres: autoEntry.eveningLitres ?? 0,
        ratePerLitre: autoEntry.ratePerLitre ?? 0
      },
      dailyEntries,
      monthlyStats
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Get monthly reports for customer
// This will only show months that have actual calendar data
exports.getMonthlyReports = async (req, res) => {
  try {
    const { customerId } = req.params;
    // If no year passed, default to current year
    const queryYear = req.query.year ? parseInt(req.query.year, 10) : new Date().getFullYear();

    // Get auto entry settings
    const autoEntry = await SimpleAutoService.getAutoStatus(customerId);

    if (!autoEntry) {
      return res.status(404).json({ message: 'Auto settings not found for this customer' });
    }

    if (!autoEntry.autoEnabled) {
      return res.json({
        autoEnabled: false,
        message: 'Auto entry not enabled for this customer',
        monthlyReports: [],
        yearlyTotals: { totalLitres: 0, totalAmount: 0, totalMonths: 0 }
      });
    }

    const morning = Number(autoEntry.morningLitres ?? 0);
    const evening = Number(autoEntry.eveningLitres ?? 0);
    const rate = Number(autoEntry.ratePerLitre ?? 0);

    const monthlyReports = [];

    // Get auto entry creation date
    const autoEntryDate = new Date(autoEntry.createdAt || new Date());
    const autoEntryYear = autoEntryDate.getFullYear();
    const autoEntryMonth = autoEntryDate.getMonth() + 1; // 1-12

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1; // 1-12

    // Only generate reports for months from auto entry creation to current month
    for (let m = 1; m <= 12; m++) {
      // Skip months before auto entry was created
      if (queryYear < autoEntryYear || (queryYear === autoEntryYear && m < autoEntryMonth)) {
        continue;
      }
      
      // Skip future months
      if (queryYear > currentYear || (queryYear === currentYear && m > currentMonth)) {
        continue;
      }

      // Get calendar data for this month
      const calendarData = await SimpleAutoService.getCalendarData(customerId, queryYear, m);

      // days in month
      const daysInMonth = new Date(queryYear, m, 0).getDate();
      
      // Use actual data from calendar
      const presentDays = calendarData.monthlyStats?.presentDays || 0;
      const absentDays = calendarData.monthlyStats?.absentDays || 0;
      const totalLitres = calendarData.monthlyStats?.totalLitres || 0;
      const totalAmount = calendarData.monthlyStats?.totalAmount || 0;

      monthlyReports.push({
        monthNum: m,
        month: new Date(queryYear, m - 1, 1).toLocaleString('default', { month: 'long' }),
        year: queryYear,
        totalDays: daysInMonth,
        presentDays,
        absentDays,
        totalLitres,
        totalAmount,
        ratePerLitre: rate
      });
    }

    // Yearly totals only for the requested year
    const yearlyTotals = monthlyReports.reduce((acc, r) => {
      acc.totalLitres += r.totalLitres;
      acc.totalAmount += r.totalAmount;
      acc.totalMonths += 1;
      return acc;
    }, { totalLitres: 0, totalAmount: 0, totalMonths: 0 });

    return res.json({
      autoEnabled: true,
      year: queryYear,
      autoSettings: {
        morningLitres: morning,
        eveningLitres: evening,
        ratePerLitre: rate
      },
      monthlyReports,
      yearlyTotals,
      totalReports: monthlyReports.length
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

