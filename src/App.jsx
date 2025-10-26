import { useState, useEffect, useCallback } from 'react';
import CodeEditor from './components/CodeEditor';
import SolutionExplorer from './components/SolutionExplorer';
import Toolbar from './components/Toolbar';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

// Örnek dosya yapısı
const sampleFiles = [
  {
    name: 'src',
    type: 'folder',
    children: [
      {
        name: 'App.jsx',
        type: 'file',
        content: `import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="App">
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
      </div>
    </div>
  )
}

export default App`
      },
      {
        name: 'main.jsx',
        type: 'file',
        content: `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`
      },
      {
        name: 'App.css',
        type: 'file',
        content: `#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}`
      },
      {
        name: 'components',
        type: 'folder',
        children: [
          {
            name: 'Header.jsx',
            type: 'file',
            content: `function Header() {
  return (
    <header>
      <h1>My Application</h1>
    </header>
  )
}

export default Header`
          },
          {
            name: 'Footer.jsx',
            type: 'file',
            content: `function Footer() {
  return (
    <footer>
      <p>&copy; 2025 My Application</p>
    </footer>
  )
}

export default Footer`
          }
        ]
      }
    ]
  },
  {
    name: 'public',
    type: 'folder',
    children: [
      {
        name: 'index.html',
        type: 'file',
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vite + React</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`
      }
    ]
  },
  {
    name: 'package.json',
    type: 'file',
    content: `{
  "name": "vite-project",
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^4.3.0"
  }
}`
  },
  {
    name: 'README.md',
    type: 'file',
    content: `# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Build

\`\`\`bash
npm run build
\`\`\`
`
  }
];

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [files, setFiles] = useState(sampleFiles);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [currentContent, setCurrentContent] = useState('');

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setCurrentContent(file.content || '');
    setHasUnsavedChanges(false);
  };

  const handleContentChange = (newContent) => {
    setCurrentContent(newContent);
    setHasUnsavedChanges(newContent !== selectedFile?.content);
  };

  const handleSave = useCallback(() => {
    if (selectedFile) {
      // Dosya içeriğini güncelle
      const updateFileContent = (items, targetFile, newContent) => {
        return items.map(item => {
          if (item === targetFile) {
            return { ...item, content: newContent };
          }
          if (item.children) {
            return {
              ...item,
              children: updateFileContent(item.children, targetFile, newContent)
            };
          }
          return item;
        });
      };

      const updatedFiles = updateFileContent(files, selectedFile, currentContent);
      setFiles(updatedFiles);
      
      // Seçili dosyayı güncelle
      setSelectedFile({ ...selectedFile, content: currentContent });
      setHasUnsavedChanges(false);
    }
  }, [selectedFile, files, currentContent]);

  // Klavye kısayolu: Ctrl+S / Cmd+S ile kaydetme
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (selectedFile && hasUnsavedChanges) {
          handleSave();
          toast.success('Dosya kaydedildi! (Ctrl+S)');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFile, hasUnsavedChanges, handleSave]);

  const handleFilesChange = (newFiles) => {
    setFiles(newFiles);
  };

  return (
    <>
      <div className="flex flex-col h-screen overflow-hidden bg-[#0d1117]">
        <Toolbar 
          onSave={handleSave}
          hasUnsavedChanges={hasUnsavedChanges}
          currentFile={selectedFile}
        />
        <div className="flex flex-1 overflow-hidden">
          <div className="w-64 shrink-0">
            <SolutionExplorer 
              files={files} 
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              onFilesChange={handleFilesChange}
            />
          </div>
          <div className="flex-1 overflow-hidden">
            <CodeEditor 
              file={selectedFile} 
              onContentChange={handleContentChange}
            />
          </div>
        </div>
      </div>
      <Toaster />
    </>
  );
}

export default App;
