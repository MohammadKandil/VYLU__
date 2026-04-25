import React from 'react';
import { motion } from 'framer-motion';
import Markdown from 'react-markdown';

const TextProcessor = ({ children, isStreaming }: { children: React.ReactNode, isStreaming: boolean }) => {
  return (
    <>
      {React.Children.map(children, child => {
        if (typeof child === 'string') {
          return child.split(/(\s+)/).map((word, i) => {
            if (word === '') return null;
            if (word.trim() === '') return <span key={`space-${i}`}>{word}</span>;
            
            if (word === '__CURSOR__') {
              return (
                <motion.span
                  key="cursor"
                  animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                  className="inline-block w-1.5 h-4 bg-[#8697F7] ml-1 align-middle"
                />
              );
            }

            if (!isStreaming) {
              return <span key={`word-${i}`}>{word}</span>;
            }
            return (
              <motion.span
                key={`word-${i}`}
                initial={{ opacity: 0, filter: "blur(8px)", y: 4, scale: 0.95 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0, scale: 1 }}
                transition={{ duration: 0.4, ease: "easeOut", delay: Math.floor(i / 2) * 0.03 }}
                className="inline-block"
              >
                {word}
              </motion.span>
            );
          });
        }
        return child;
      })}
    </>
  );
};

export const StreamingMarkdown = ({ content, isStreaming }: { content: string, isStreaming: boolean }) => {
  const displayContent = isStreaming ? content + " __CURSOR__" : content;

  const components = {
    p: ({node, children, ...props}: any) => <p {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></p>,
    h1: ({node, children, ...props}: any) => <h1 {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></h1>,
    h2: ({node, children, ...props}: any) => <h2 {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></h2>,
    h3: ({node, children, ...props}: any) => <h3 {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></h3>,
    h4: ({node, children, ...props}: any) => <h4 {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></h4>,
    h5: ({node, children, ...props}: any) => <h5 {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></h5>,
    h6: ({node, children, ...props}: any) => <h6 {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></h6>,
    li: ({node, children, ...props}: any) => <li {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></li>,
    strong: ({node, children, ...props}: any) => <strong {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></strong>,
    em: ({node, children, ...props}: any) => <em {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></em>,
    span: ({node, children, ...props}: any) => <span {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></span>,
    a: ({node, children, ...props}: any) => <a {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></a>,
    blockquote: ({node, children, ...props}: any) => {
      // Check if it's the Architect's Synthesis block
      const isSynthesis = node.children?.some((c: any) => 
        c.tagName === 'h4' && c.children?.[0]?.value?.includes("Architect's Synthesis")
      );
      
      return (
        <blockquote {...props}>
          {children}
          {isSynthesis && <div className="absolute top-4 right-4 processing-dot" />}
        </blockquote>
      );
    },
    pre: ({node, children, ...props}: any) => {
      // Check if it's a math block
      const codeChild = node.children?.find((c: any) => c.tagName === 'code');
      const isMath = codeChild?.properties?.className?.includes('language-math');
      
      if (isMath) {
        return (
          <div className="vylu-formula">
            <div className="vylu-formula-label">EQUATION</div>
            <div className="vylu-formula-content">
              <TextProcessor isStreaming={isStreaming}>{codeChild.children[0].value}</TextProcessor>
            </div>
          </div>
        );
      }
      return <pre {...props}>{children}</pre>;
    },
    code: ({node, inline, className, children, ...props}: any) => {
      const match = /language-(\w+)/.exec(className || '');
      if (!inline && match && match[1] === 'math') {
        return (
          <div className="vylu-formula">
            <div className="vylu-formula-label">EQUATION</div>
            <div className="vylu-formula-content">
              <TextProcessor isStreaming={isStreaming}>{String(children).replace(/\n$/, '')}</TextProcessor>
            </div>
          </div>
        );
      }
      return <code className={className} {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></code>;
    },
    th: ({node, children, ...props}: any) => <th {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></th>,
    td: ({node, children, ...props}: any) => <td {...props}><TextProcessor isStreaming={isStreaming}>{children}</TextProcessor></td>,
  };

  return (
    <div className="relative">
      <Markdown components={components}>{displayContent}</Markdown>
    </div>
  );
};
