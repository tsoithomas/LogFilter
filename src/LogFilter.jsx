import { useState, useRef } from 'react';
import './LogFilter.css';

function LogFilter() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [processingComplete, setProcessingComplete] = useState(false);
  const [filteredBlob, setFilteredBlob] = useState(null);
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  // Validate that all conditions are met
  const isStartButtonEnabled = () => {
    if (!selectedFile || !startDate || !endDate || isProcessing) {
      return false;
    }
    
    // Check that end time >= start time
    const start = new Date(startDate);
    const end = new Date(endDate);
    return end >= start;
  };

  // Parse timestamp from log line
  const parseLogTimestamp = (line, year) => {
    // Format: "MMM DD HH:mm:ss" (e.g., "Feb  2 15:49:02")
    const match = line.match(/^([A-Z][a-z]{2})\s+(\d{1,2})\s+(\d{2}):(\d{2}):(\d{2})/);
    if (!match) return null;

    const [, month, day, hour, minute, second] = match;
    const monthMap = {
      'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
      'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };

    const date = new Date(year, monthMap[month], parseInt(day), parseInt(hour), parseInt(minute), parseInt(second));
    return date;
  };

  // Process the log file
  const handleStart = async () => {
    if (!isStartButtonEnabled()) return;

    setIsProcessing(true);
    setProgress(0);
    setShowModal(true);
    setProcessingComplete(false);
    setFilteredBlob(null);

    try {
      const startTime = new Date(startDate);
      const endTime = new Date(endDate);
      const year = startTime.getFullYear(); // Use the year from start date

      const fileSize = selectedFile.size;
      const chunkSize = 1024 * 1024; // 1MB chunks
      let offset = 0;
      let leftover = '';
      const filteredLines = [];

      while (offset < fileSize) {
        const chunk = selectedFile.slice(offset, offset + chunkSize);
        const text = await chunk.text();

        // Combine leftover from previous chunk with current chunk
        const fullText = leftover + text;
        const lines = fullText.split('\n');

        // Keep the last incomplete line for next iteration
        leftover = lines.pop() || '';

        // Process complete lines
        for (const line of lines) {
          if (line.trim()) {
            const timestamp = parseLogTimestamp(line, year);
            if (timestamp && timestamp >= startTime && timestamp <= endTime) {
              filteredLines.push(line);
            }
          }
        }

        offset += chunkSize;
        const newProgress = Math.min((offset / fileSize) * 100, 100);
        setProgress(newProgress);

        // Allow UI to update - add small delay to make progress visible
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      // Process any remaining leftover
      if (leftover.trim()) {
        const timestamp = parseLogTimestamp(leftover, year);
        if (timestamp && timestamp >= startTime && timestamp <= endTime) {
          filteredLines.push(leftover);
        }
      }

      // Create the filtered file blob
      const blob = new Blob([filteredLines.join('\n')], { type: 'text/plain' });
      setFilteredBlob(blob);
      setProgress(100);
      setProcessingComplete(true);
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Error processing file: ' + error.message);
      setShowModal(false);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle download button click
  const handleDownload = () => {
    if (!filteredBlob) return;

    const url = URL.createObjectURL(filteredBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `filtered_${selectedFile.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setProgress(0);
    setProcessingComplete(false);
    setFilteredBlob(null);
  };

  return (
    <div className="log-filter-container">
      <h1>Log File Filter</h1>
      
      <div className="form-section">
        <label htmlFor="file-input" className="form-label">
          Select Log File:
        </label>
        <input
          id="file-input"
          ref={fileInputRef}
          type="file"
          accept=".log,.txt,.out"
          onChange={handleFileChange}
          className="file-input"
          disabled={isProcessing}
        />
        {selectedFile && (
          <p className="file-info">
            Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <div className="form-section">
        <label htmlFor="start-date" className="form-label">
          Start Time:
        </label>
        <input
          id="start-date"
          type="datetime-local"
          step="1"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="datetime-input"
          disabled={isProcessing}
        />
      </div>

      <div className="form-section">
        <label htmlFor="end-date" className="form-label">
          End Time:
        </label>
        <input
          id="end-date"
          type="datetime-local"
          step="1"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="datetime-input"
          disabled={isProcessing}
        />
        {startDate && endDate && new Date(endDate) < new Date(startDate) && (
          <p className="error-message">End time must be greater than or equal to start time</p>
        )}
      </div>

      <div className="form-section">
        <button
          onClick={handleStart}
          disabled={!isStartButtonEnabled()}
          className="start-button"
        >
          {isProcessing ? 'Processing...' : 'Start'}
        </button>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            {processingComplete && (
              <button
                className="modal-close-x"
                onClick={handleCloseModal}
                aria-label="Close"
              >
                ×
              </button>
            )}

            <h2>{processingComplete ? 'Processing Complete!' : 'Processing File...'}</h2>

            <div className="progress-section">
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="progress-text">{progress.toFixed(1)}%</p>
            </div>

            {processingComplete && (
              <div className="modal-actions">
                <button
                  className="download-button"
                  onClick={handleDownload}
                >
                  Download Filtered File
                </button>
              </div>
            )}

            {isProcessing && (
              <p className="processing-message">Please wait while we filter your log file...</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default LogFilter;

