# Use Python 3.10 with TensorFlow support
FROM python:3.10-slim

# Set working directory
WORKDIR /app

# Install system dependencies for OpenCV and image processing
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY backend-requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r backend-requirements.txt

# Copy the entire application
COPY . .

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV PORT=7860
ENV WORKSPACE_ROOT=/app

# Expose port
EXPOSE 7860

# Run the application
CMD ["gunicorn", "--chdir", "backend", "app:app", "--bind", "0.0.0.0:7860", "--workers", "2", "--timeout", "120"]
