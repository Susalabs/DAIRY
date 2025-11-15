const Animal = require('../models/Animal');
const Customer = require('../models/Customer');
const CustomerAuto = require('../models/CustomerAuto');
const Production = require('../models/Production');
const PurchaseOrder = require('../models/PurchaseOrder');
const Vendor = require('../models/Vendor');

// Get comprehensive dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    const monthStart = new Date(currentYear, currentMonth, 1);
    const monthEnd = new Date(currentYear, currentMonth + 1, 0);

    // Get all counts in parallel for better performance
    const [
      totalAnimals,
      activeAnimals,
      totalCustomers,
      activeCustomers,
      autoEntryCustomers,
      totalVendors,
      activeVendors,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      todayProduction,
      monthProduction,
      todaySales,
      monthSales
    ] = await Promise.all([
      // Animal Stats
      Animal.countDocuments(),
      Animal.countDocuments({ status: 'active' }),
      
      // Customer Stats
      Customer.countDocuments(),
      Customer.countDocuments({ active: true }),
      CustomerAuto.countDocuments({ autoEnabled: true }),
      
      // Vendor Stats
      Vendor.countDocuments(),
      Vendor.countDocuments({ status: 'active' }),
      
      // Purchase Order Stats
      PurchaseOrder.countDocuments(),
      PurchaseOrder.countDocuments({ status: 'pending' }),
      PurchaseOrder.countDocuments({ status: 'delivered' }),
      
      // Production Stats
      Production.aggregate([
        { $match: { date: today } },
        { $group: { _id: null, totalLitres: { $sum: '$totalLitres' } } }
      ]),
      Production.aggregate([
        { $match: { date: { $gte: monthStart, $lte: monthEnd } } },
        { $group: { _id: null, totalLitres: { $sum: '$totalLitres' } } }
      ]),
      
      // Sales Stats (from auto entries)
      CustomerAuto.aggregate([
        { $match: { autoEnabled: true, lastEntryDate: { $ne: today } } },
        { $group: { 
          _id: null, 
          totalLitres: { $sum: { $add: ['$morningLitres', '$eveningLitres'] } },
          totalAmount: { $sum: { 
            $multiply: [
              { $add: ['$morningLitres', '$eveningLitres'] },
              '$ratePerLitre'
            ]
          }}
        }}
      ]),
      CustomerAuto.aggregate([
        { $match: { autoEnabled: true } },
        { $group: { 
          _id: null, 
          totalLitres: { $sum: { 
            $multiply: [
              { $add: ['$morningLitres', '$eveningLitres'] },
              30 // Approximate monthly calculation
            ]
          }},
          totalAmount: { $sum: { 
            $multiply: [
              { $add: ['$morningLitres', '$eveningLitres'] },
              '$ratePerLitre',
              30 // Approximate monthly calculation
            ]
          }}
        }}
      ])
    ]);

    // Get recent activities
    const [recentOrders, recentProduction] = await Promise.all([
      PurchaseOrder.find()
        .populate('vendor')
        .sort({ createdAt: -1 })
        .limit(5),
      Production.find()
        .populate('animal')
        .sort({ date: -1 })
        .limit(5)
    ]);

    // Get animal type distribution
    const animalTypes = await Animal.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // Get vendor type distribution
    const vendorTypes = await Vendor.aggregate([
      { $group: { _id: '$vendorType', count: { $sum: 1 } } }
    ]);

    // Get customer status distribution
    const customerStatus = await Customer.aggregate([
      { $group: { _id: '$active', count: { $sum: 1 } } }
    ]);

    // Calculate monthly trends
    const monthlyTrends = await Production.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(currentYear, currentMonth - 5, 1), // Last 6 months
            $lte: monthEnd
          }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          totalLitres: { $sum: '$totalLitres' },
          entries: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format the response
    const dashboardStats = {
      overview: {
        animals: {
          total: totalAnimals,
          active: activeAnimals,
          types: animalTypes.reduce((acc, type) => {
            acc[type._id] = type.count;
            return acc;
          }, {})
        },
        customers: {
          total: totalCustomers,
          active: activeCustomers,
          autoEntry: autoEntryCustomers,
          status: customerStatus.reduce((acc, status) => {
            acc[status._id ? 'active' : 'inactive'] = status.count;
            return acc;
          }, {})
        },
        vendors: {
          total: totalVendors,
          active: activeVendors,
          types: vendorTypes.reduce((acc, type) => {
            acc[type._id] = type.count;
            return acc;
          }, {})
        },
        purchases: {
          total: totalOrders,
          pending: pendingOrders,
          delivered: deliveredOrders
        }
      },
      production: {
        today: todayProduction[0]?.totalLitres || 0,
        thisMonth: monthProduction[0]?.totalLitres || 0,
        trends: monthlyTrends.map(trend => ({
          month: `${trend._id.year}-${String(trend._id.month).padStart(2, '0')}`,
          litres: trend.totalLitres,
          entries: trend.entries
        }))
      },
      sales: {
        today: {
          litres: todaySales[0]?.totalLitres || 0,
          amount: todaySales[0]?.totalAmount || 0
        },
        thisMonth: {
          litres: monthSales[0]?.totalLitres || 0,
          amount: monthSales[0]?.totalAmount || 0
        }
      },
      recentActivities: {
        orders: recentOrders.map(order => ({
          id: order._id,
          orderNumber: order.orderNumber,
          vendor: order.vendor.name,
          amount: order.totalAmount,
          status: order.status,
          date: order.orderDate
        })),
        production: recentProduction.map(prod => ({
          id: prod._id,
          animal: prod.animal?.name || 'Unknown',
          litres: prod.totalLitres,
          date: prod.date,
          absent: prod.absent
        }))
      },
      summary: {
        totalRevenue: monthSales[0]?.totalAmount || 0,
        totalExpenses: 0, // Can be calculated from purchase orders
        netProfit: monthSales[0]?.totalAmount || 0,
        efficiency: activeAnimals > 0 ? (monthProduction[0]?.totalLitres || 0) / activeAnimals : 0
      }
    };

    res.json({
      success: true,
      data: dashboardStats,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};

// Get quick stats for dashboard cards
exports.getQuickStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalAnimals,
      activeAnimals,
      totalCustomers,
      autoEntryCustomers,
      todayProduction,
      todaySales,
      pendingOrders
    ] = await Promise.all([
      Animal.countDocuments({ status: 'active' }),
      Animal.countDocuments({ status: 'active' }),
      Customer.countDocuments({ active: true }),
      CustomerAuto.countDocuments({ autoEnabled: true }),
      Production.aggregate([
        { $match: { date: today } },
        { $group: { _id: null, totalLitres: { $sum: '$totalLitres' } } }
      ]),
      CustomerAuto.aggregate([
        { $match: { autoEnabled: true, lastEntryDate: { $ne: today } } },
        { $group: { 
          _id: null, 
          totalAmount: { $sum: { 
            $multiply: [
              { $add: ['$morningLitres', '$eveningLitres'] },
              '$ratePerLitre'
            ]
          }}
        }}
      ]),
      PurchaseOrder.countDocuments({ status: 'pending' })
    ]);

    const quickStats = {
      animals: activeAnimals,
      customers: totalCustomers,
      autoCustomers: autoEntryCustomers,
      production: todayProduction[0]?.totalLitres || 0,
      sales: todaySales[0]?.totalAmount || 0,
      pendingOrders: pendingOrders
    };

    res.json({
      success: true,
      data: quickStats
    });

  } catch (error) {
    console.error('Quick stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quick statistics',
      error: error.message
    });
  }
};