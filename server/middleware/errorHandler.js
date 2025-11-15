// middleware/errorHandler.js
module.exports = (err, req, res, next) => {
  // Log for server
  // console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal Server Error'
  });
};
