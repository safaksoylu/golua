import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { FileCode } from 'lucide-react';

function CodeEditor({ file, onContentChange }) {
  const [content, setContent] = useState('');

  useEffect(() => {
    if (file) {
      setContent(file.content || '');
    }
  }, [file]);

  const handleEditorChange = (value) => {
    setContent(value);
    if (onContentChange) {
      onContentChange(value);
    }
  };

  const getLanguage = (filename) => {
    if (!filename) return 'javascript';
    const ext = filename.split('.').pop().toLowerCase();
    const languageMap = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      cs: 'csharp',
      php: 'php',
      rb: 'ruby',
      go: 'go',
      rs: 'rust',
      html: 'html',
      css: 'css',
      json: 'json',
      xml: 'xml',
      md: 'markdown',
      sql: 'sql',
      sh: 'shell',
      yml: 'yaml',
      yaml: 'yaml',
    };
    return languageMap[ext] || 'plaintext';
  };

  return (
    <div className="h-full flex flex-col bg-[#0d1117]">
      {file ? (
        <>
          <div className="px-4 py-2 border-b border-gray-700 flex items-center gap-2">
            <FileCode className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-white">{file.name}</span>
            <span className="text-xs text-gray-400 ml-auto">
              {getLanguage(file.name).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <Editor
              height="100%"
              language={getLanguage(file.name)}
              value={content}
              onChange={handleEditorChange}
              theme="vs-dark"
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: 'on',
                roundedSelection: false,
                scrollBeyondLastLine: false,
                readOnly: false,
                automaticLayout: true,
                padding: { top: 16 },
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', monospace",
                fontLigatures: true,
                cursorBlinking: 'smooth',
                smoothScrolling: true,
              }}
            />
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <Card className="p-8 text-center bg-[#1e1e1e] border-gray-700">
            <FileCode className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-sm text-gray-400">
              Bir dosya seçin veya yeni bir dosya oluşturun
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}

export default CodeEditor;
