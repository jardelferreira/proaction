    export function parseIndentedList(text: string) {
        const lines = text.split('\n').filter(Boolean);
        const returned = lines.map(line => {
            const match = line.match(/^(\s*)/);
            const spaces = match ? match[0].length : 0;

            return {
                level: Math.floor(spaces / 2),
                text: line.trim(),
            };
        });
        console.log(returned)
        return returned
    }

export function parseNumberedTree(text: string) {
  const lines = text
    .split('\n')
    .filter(l => l.trim().length > 0);

  const counters: number[] = [];

  return lines.map(line => {
    const spaces = line.match(/^ */)?.[0].length ?? 0;
    const level = Math.floor(spaces / 2);

    // garante índice do nível
    counters[level] = (counters[level] ?? 0) + 1;

    // zera níveis mais profundos
    counters.length = level + 1;

    const index = counters.join('.');

    return {
      level,
      index,
      text: line.trim(),
    };
  });
}

export type ListNode = {
  text: string
  children: ListNode[]
}

export function parseIndentedTree(text: string): ListNode[] {
  const lines = text.split('\n').filter(l => l.trim().length > 0)

  const root: ListNode[] = []
  const stack: { level: number; node: ListNode }[] = []

  for (const line of lines) {
    const spaces = line.match(/^(\s*)/)?.[0].length ?? 0
    const level = Math.floor(spaces / 2)

    const node: ListNode = {
      text: line.trim(),
      children: [],
    }

    if (level === 0) {
      root.push(node)
      stack.length = 0
      stack.push({ level, node })
      continue
    }

    while (stack.length && stack[stack.length - 1].level >= level) {
      stack.pop()
    }

    const parent = stack[stack.length - 1]
    if (parent) {
      parent.node.children.push(node)
    } else {
      root.push(node)
    }

    stack.push({ level, node })
  }

  return root
}

