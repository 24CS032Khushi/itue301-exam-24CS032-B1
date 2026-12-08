module.exports = (req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const elapsed = Number(process.hrtime.bigint() - start) / 1e6;
    const path = req.originalUrl.split('?')[0];
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${elapsed.toFixed(2)} ms]`);
  });
  next();
};
