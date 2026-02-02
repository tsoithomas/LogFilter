# Log File Filter

A client-side React application for filtering log files by timestamp. This application processes log files entirely in the browser without requiring any server-side components.

## Features

- **Client-Side Processing**: All file processing happens in the browser - no server upload required
- **Large File Support**: Efficiently handles very large log files (700MB+) using chunked reading
- **Timestamp Filtering**: Filter log entries by date and time range with second-level granularity
- **Progress Tracking**: Real-time progress bar during file processing
- **Validation**: Smart validation ensures all required inputs are provided and valid
- **Download Results**: Automatically downloads the filtered log file

## Log File Format

The application expects log files in the following format:

```
MMM DD HH:mm:ss hostname application message
```

Example:
```
Feb  2 15:49:02 app-prod16-aws-use01 cmicprod_adminServer.out #011at oracle.jbo.server.EntityImpl.doDML(EntityImpl.java:9798)
Feb  2 15:49:02 app-prod16-aws-use01 cmicprod_adminServer.out #011at ca.cmic.field.submittals.entity.v2.PmSubmittalV2VImpl.doDML(PmSubmittalV2VImpl.java:1183)
```

Where:
- `MMM` = 3-letter month abbreviation (Jan, Feb, Mar, etc.)
- `DD` = Day of month (1-31, may have leading space)
- `HH:mm:ss` = 24-hour time format

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository or navigate to the project directory:
```bash
cd LogFilter
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

To create a production build:

```bash
npm run build
```

The built files will be in the `dist` directory. You can preview the production build with:

```bash
npm run preview
```

## Usage

1. **Select a Log File**: Click the file input to select a log file from your local filesystem (.log, .txt, or .out files)

2. **Set Start Time**: Use the date/time picker to select the starting timestamp for filtering
   - Supports: Month, Day, Hour, Minute, Second

3. **Set End Time**: Use the date/time picker to select the ending timestamp for filtering
   - Must be greater than or equal to the start time

4. **Start Processing**: Click the "Start" button to begin filtering
   - The button is disabled until all conditions are met:
     - A file is selected
     - Start time is set
     - End time is set
     - End time >= Start time

5. **Monitor Progress**: Watch the progress bar as the file is processed

6. **Download Results**: The filtered file will automatically download when processing is complete
   - Filename format: `filtered_[original_filename]`

## Technical Details

### Performance Optimizations

- **Chunked Reading**: Files are read in 1MB chunks to avoid memory issues with large files
- **Streaming Processing**: Lines are processed as they're read, not all at once
- **Efficient Parsing**: Uses regex for fast timestamp extraction
- **Progress Updates**: UI updates are throttled to maintain responsiveness

### Browser Compatibility

This application uses modern browser APIs:
- FileReader API for reading files
- Blob API for creating download files
- datetime-local input type for date/time selection

Recommended browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Technologies Used

- **React 19**: UI framework
- **Vite**: Build tool and development server
- **CSS3**: Styling with modern features

## License

This project is open source and available under the MIT License.
