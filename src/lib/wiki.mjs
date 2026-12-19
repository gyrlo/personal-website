// Markdown AST transformer; code blocks, inline code and existing links are not rewritten.
const pattern = /\[\[([a-z0-9][a-z0-9-]*)(?:\|([^\]\n]+))?\]\]/g;
export function remarkWikiLinks() {
  return (tree) => {
    function walk(node) {
      if (!node.children || ['link', 'linkReference', 'image', 'code', 'inlineCode'].includes(node.type)) return;
      node.children = node.children.flatMap((child) => {
        if (child.type !== 'text') { walk(child); return [child]; }
        const value = child.value;
        const parts = [];
        let end = 0;
        for (const match of value.matchAll(pattern)) {
          if (match.index > end) parts.push({type:'text',value:value.slice(end,match.index)});
          parts.push({type:'link',url:'/dictionary/'+match[1]+'/',children:[{type:'text',value:match[2] || match[1].replaceAll('-',' ')}]});
          end = match.index + match[0].length;
        }
        if (!parts.length) return [child];
        if (end < value.length) parts.push({type:'text',value:value.slice(end)});
        return parts;
      });
    }
    walk(tree);
  };
}
