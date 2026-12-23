export function notFound(request, response) {
  response.status(404).json({
    message: `Route not found: ${request.method} ${request.path}`,
  });
}

export function errorHandler(error, _request, response, _next) {
  if (error.name === "ValidationError") {
    return response.status(400).json({ message: error.message });
  }

  if (error.name === "CastError") {
    return response.status(400).json({ message: "Invalid record identifier." });
  }

  if (error.code === 11000) {
    return response.status(409).json({
      message: "An account already exists for this email.",
    });
  }

  console.error(error);
  return response.status(500).json({ message: "An unexpected server error occurred." });
}
