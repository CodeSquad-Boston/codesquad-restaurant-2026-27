import 'dotenv/config';

// Throw one of these from any controller: throw new HttpError(404, 'Restaurant not found')
// Express 5 catches errors from async handlers and sends them here automatically.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status ?? (err.name === 'CastError' ? 400 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: status >= 500 ? 'Something went wrong on our side.' : err.message,
    ...(err.details ? { details: err.details } : {}),
    ...(err.story ? { story: err.story } : {}),
  });
}

/**
 * A placeholder for routes that a story hasn't built yet.
 * Hit one and you get a 501 telling you which ticket to grab. Delete the stub when you ship the story.
 */
export function notBuiltYet(storyId) {
  return (req, res) =>
    res.status(501).json({ error: `Not built yet. This is story ${storyId} on the board.`, story: storyId });
}
