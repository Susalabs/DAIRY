const Customer = require('../models/Customer');

exports.createCustomer = async (req, res) => {
  try {
    const { name, mobile, houseNo, address, ratePerLitre } = req.body;
    if (!name || !mobile) return res.status(400).json({ message: 'name and mobile required' });
    const c = new Customer({ name, mobile, houseNo, address, ratePerLitre });
    await c.save();
    res.json({ message: 'Customer created', customer: c });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.listCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ name: 1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const { name, mobile, houseNo, address, ratePerLitre, active } = req.body;
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { name, mobile, houseNo, address, ratePerLitre, active },
      { new: true, runValidators: true }
    );
    
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleCustomerStatus = async (req, res) => {
  try {
    const { active } = req.body;
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { active },
      { new: true }
    );
    
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
