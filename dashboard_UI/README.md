# ☕ Coffee Leaf AI - Disease Analysis Platform

A professional AI-powered web dashboard for coffee leaf disease detection, classification, and severity analysis. Built for researchers, farmers, and agritech engineers.

## Features

### 🖼️ Image Analysis
- **Upload & Preview**: Drag-and-drop image upload with zoom controls
- **Disease Classification**: AI-powered detection with confidence scores
- **Segmentation Analysis**: Visual disease detection and class distribution
- **Severity Assessment**: Detailed metrics on disease impact and spread

### 📊 Visualizations
- Circular progress rings for confidence scores
- Radar charts for severity component analysis
- Bar charts for metric breakdown
- Color-coded segmentation masks
- Interactive class toggles with pixel percentages

### 💾 Export Options
- Download original images
- Download segmentation masks
- Export JSON analysis reports
- Complete disease assessment data

### 🎨 Design
- Modern, scientific aesthetic
- Professional color scheme (coffee-brown themed)
- Light and dark mode support
- Fully responsive layout
- Smooth animations and transitions

## Architecture

### Components
- **Navbar**: API status monitoring and theme toggle
- **Sidebar**: Navigation between analysis pages
- **ImageUpload**: File upload with preview and zoom
- **ClassificationResult**: Disease diagnosis display
- **SegmentationPanel**: Disease detection visualization
- **SeverityAnalysis**: Impact and spread metrics
- **ClassLegend**: Disease class reference
- **ReportDownload**: Export analysis results

### API Integration
The dashboard connects to two AI services:

1. **Classification API** (`https://popular-light-ocelot.ngrok-free.app/predict`)
   - Disease class prediction
   - Probability confidence scoring

2. **Segmentation & Severity API** (`https://alive-cheetah-precisely.ngrok-free.app`)
   - `/predict`: Pixel-level disease detection
   - `/severity`: Disease impact assessment
   - `/classes`: Available disease classes

### Data Flow
```
Upload Image
    ↓
Store Preview
    ↓
Send to APIs (parallel)
    ↓
Classification + Segmentation + Severity
    ↓
Display Results + Allow Downloads
```

## Disease Classes

- **Leaf**: Healthy leaf tissue (green)
- **Miner**: Leaf miner damage (dark brown)
- **Rust**: Rust disease spots (yellow)
- **Phoma**: Phoma disease (brown spots)
- **Background**: Non-leaf areas

## Severity Levels

- **Negligible** (Green): Minimal disease impact
- **Low** (Yellow): Preventive measures recommended
- **Medium** (Orange): Treatment may be necessary
- **High** (Red): Immediate intervention required

## Technical Stack

- **Framework**: Next.js 16 with React 19
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Icons**: Lucide React
- **Theme**: next-themes
- **UI Components**: shadcn/ui

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```

3. **Open browser**
   Navigate to `http://localhost:3000`

## Usage

1. **Upload a coffee leaf image**
   - JPG or PNG format
   - Drag-and-drop or click to browse
   - Preview with zoom controls

2. **Analyze the image**
   - Click "Analyze Image" button
   - Wait for API responses
   - View classification, segmentation, and severity results

3. **Explore results**
   - Toggle disease classes in segmentation view
   - Adjust mask opacity
   - Hover for detailed percentages

4. **Export data**
   - Download original image
   - Download segmentation mask
   - Export JSON report with all metrics

## API Response Format

### Classification Response
```json
{
  "class": "healthy",
  "probability": 100
}
```

### Segmentation Response
```json
{
  "mask": "data:image/png;base64,...",
  "classes": ["background", "leaf", "miner", "rust", "phoma"],
  "class_percentages": {
    "background": 25.5,
    "leaf": 70.2,
    "miner": 2.1,
    "rust": 1.8,
    "phoma": 0.4
  }
}
```

### Severity Response
```json
{
  "severity_score": 3.75,
  "severity_level": "Negligible",
  "details": {
    "surface": 0.0316,
    "density": 0.0392,
    "gravity": 0.0189,
    "dispersion": 0.1130
  }
}
```

## Notes

- All percentage values are automatically multiplied by 100 for display
- API health status is checked every 30 seconds
- Masks are rendered with opacity control for better visibility
- All images are stored in browser memory only (no server storage)
- Theme preference is persisted in localStorage

## License

Built with v0.app
