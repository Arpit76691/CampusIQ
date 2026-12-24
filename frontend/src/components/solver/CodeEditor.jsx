import React, { useRef } from 'react';
import Editor from '@monaco-editor/react';
import { RotateCcw } from 'lucide-react';
import { useTheme } from '../../context/themeStore';
import { STARTER_CODE } from './starterCode';

const CodeEditor = ({ language, setLanguage, code, setCode, problem }) => {
  const editorRef = useRef(null);
  const { theme } = useTheme();

  const getTemplate = (lang) => {
    return problem?.starterCode?.[lang] || STARTER_CODE[lang] || '';
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    setCode(getTemplate(newLang));
  };

  const handleResetCode = () => {
    setCode(getTemplate(language));
  };

  return (
    <div className="code-editor-wrapper">
      <div className="editor-toolbar">
        <div className="editor-toolbar-left">
          <label className="toolbar-label" htmlFor="lang-select">Language</label>
          <select
            id="lang-select"
            className="select-language"
            value={language}
            onChange={handleLanguageChange}
          >
            <option value="java">Java 21</option>
            <option value="python">Python 3.12</option>
            <option value="cpp">C++ 20 (GCC)</option>
            <option value="javascript">JavaScript (Node.js)</option>
          </select>
        </div>

        <div className="editor-toolbar-right">
          <span className="editor-kbd-hint" title="Keyboard shortcuts">
            Ctrl+Enter Run · Ctrl+Shift+Enter Submit
          </span>
          <button
            type="button"
            className="btn-editor-action"
            onClick={handleResetCode}
            title="Reset to starter boilerplate"
          >
            <RotateCcw size={13} aria-hidden="true" /> Reset
          </button>
        </div>
      </div>

      <div className="monaco-container">
        <Editor
          height="100%"
          language={language === 'cpp' ? 'cpp' : language}
          value={code}
          onChange={(val) => setCode(val || '')}
          theme={theme === 'dark' ? 'vs-dark' : 'vs'}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 13.5,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            lineNumbers: 'on',
            suggestOnTriggerCharacters: true,
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
};

export default CodeEditor;
