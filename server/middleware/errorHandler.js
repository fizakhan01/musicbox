module.exports = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join('. '); }
  else if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}: ${err.value}`; }
  else if (err.code === 11000) {
    status = 409;
    if (err.keyValue?.email) message = 'That email is already registered';
    else if (err.keyValue?.name) message = 'You already have a playlist with that name';
    else message = 'That song already exists in the catalogue';
  }
  else if (err.name === 'TokenExpiredError') { status = 401; message = 'Session expired. Please log in again.'; }
  else if (err.name === 'JsonWebTokenError') { status = 401; message = 'Invalid token'; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body'; }

  if (status === 500) console.error(err);
  res.status(status).json({ success: false, message: status === 500 && process.env.NODE_ENV === 'production' ? 'Something went wrong' : message });
};
