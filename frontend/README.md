# Triveni Chat App

A React + TypeScript chat application using Vite, Tailwind CSS, and Bootstrap Icons.

## Features

- Modern React with hooks (useState, useEffect)
- TypeScript for type safety
- Tailwind CSS for styling
- Bootstrap Icons for UI icons
- Real-time chat interface
- Integration with backend LLM API
- Responsive design

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will open at `http://localhost:3001`

### Build

```bash
npm run build
```

## API Configuration

The app expects the backend LLM API to be running at:
```
http://localhost:3000/api
```

Make sure your backend is running before using the chat feature.

## Architecture

- `src/components/Chat.tsx` - Main chat component
- `src/services/chatService.ts` - API service for LLM communication
- `src/types/message.ts` - TypeScript interfaces
- `src/App.tsx` - Root app component

## Styling

The app uses:
- **Tailwind CSS** for utility-first CSS
- **Bootstrap Icons** for icons
- Dark theme with teal accents
