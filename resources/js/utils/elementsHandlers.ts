export function handleListTextareaTab(
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  value: string,
  onChange: (v: string) => void
) {
  if (e.key !== 'Tab') return;

  e.preventDefault();

  const textarea = e.currentTarget;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;

  const lines = value.split('\n');

  // descobre linha inicial/final da seleção
  let charCount = 0;
  let startLine = 0;
  let endLine = lines.length - 1;

  for (let i = 0; i < lines.length; i++) {
    const lineLen = lines[i].length + 1;

    if (start >= charCount && start < charCount + lineLen) {
      startLine = i;
    }

    if (end >= charCount && end < charCount + lineLen) {
      endLine = i;
      break;
    }

    charCount += lineLen;
  }

  // aplica indent / unindent
  for (let i = startLine; i <= endLine; i++) {
    if (e.shiftKey) {
      // remove até 2 espaços
      lines[i] = lines[i].replace(/^ {1,2}/, '');
    } else {
      lines[i] = '  ' + lines[i];
    }
  }

  const newValue = lines.join('\n');
  onChange(newValue);

  // reposiciona cursor depois do update
  requestAnimationFrame(() => {
    const delta = e.shiftKey ? -2 : 2;
    textarea.selectionStart = start + delta;
    textarea.selectionEnd = end + delta;
  });
}

export type ResizeHandlePosition =
  | 'n' | 's' | 'e' | 'w'
  | 'ne' | 'nw' | 'se' | 'sw';

export const HANDLE_STYLES: Record<ResizeHandlePosition, string> = {
  n:  'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-n-resize',
  s:  'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-s-resize',
  e:  'right-0 top-1/2 translate-x-1/2 -translate-y-1/2 cursor-e-resize',
  w:  'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-w-resize',

  ne: 'top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-ne-resize',
  nw: 'top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nw-resize',
  se: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-se-resize',
  sw: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-sw-resize',
};

export function extractVariables(text: string): string[] {
  const regex = /\{\{\s*(\w+)\s*\}\}/g;
  const matches = new Set<string>();
  let match;

  while ((match = regex.exec(text)) !== null) {
    matches.add(match[1]);
  }

  return Array.from(matches);
}
