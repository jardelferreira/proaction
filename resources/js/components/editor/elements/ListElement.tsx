import { CertificateElement } from '@/types/certificate';
import { useEditor } from '@/contexts/EditorContext';
import { cn } from '@/lib/utils';
import { parseIndentedList } from '@/utils/parseList';
import { ListNode } from '@/utils/parseList';
import { parseIndentedTree } from '@/utils/parseList'
import { ResizeHandle } from '../ResizeHendle';
import { ResizeHandlePosition } from '@/utils/elementsHandlers';
import { replacePlaceholders } from '@/data/mockCertificateData';

type Props = {
    element: CertificateElement;
    onMouseDown: (
        e: React.MouseEvent,
        element: CertificateElement
    ) => void;
};

function renderNodes(nodes: ListNode[], styles: any): React.ReactNode {
    return (
        <ol className="lista-hierarquica"
            style={{
                fontFamily: styles?.fontFamily,
                fontSize: styles?.fontSize,
                fontWeight: styles?.fontWeight,
                color: styles?.color,
                textAlign: styles?.textAlign,
                listStylePosition: 'inside'
            }}
        >
            {nodes.map((node, i) => (
                <li key={i}>
                    {node.text}
                    {node.children.length > 0 && renderNodes(node.children, styles)}
                </li>
            ))}
        </ol>
    )
}

export function ListElement({ element, onMouseDown }: Props) {
    const { selectedElement, editorState, variableDefaults } = useEditor();
    const isSelected = selectedElement?.id === element.id;
    const content = editorState.showPreview
        ? replacePlaceholders(element.content ?? '', variableDefaults)
        : (element.content ?? '');
    const tree = parseIndentedTree(content);
    if (element.type !== 'list') return null;

    const items = parseIndentedList(content);

    const lines = content
        .split('\n')
        .filter(line => line.trim().length > 0);
    const textStyle = element.style;

    return (
        <div
            className={cn(
                'draggable-element select-none',
                isSelected && 'selected'
            )}
            style={{
                position: 'absolute',
                left: element.position.x,
                top: element.position.y,
                width: element.size.width,
                height: element.size.height,
                overflow: 'hidden',
            }}
            onMouseDown={(e) => onMouseDown(e, element)}
        >
            {element.listStyle === 'ordered' && (
                renderNodes(tree, element)
            )

            }

            {/* {element.listStyle === 'ordered' && (
                <ol
                    className="lista-hierarquica"
                    style={{
                        fontFamily: textStyle?.fontFamily,
                        fontSize: textStyle?.fontSize,
                        fontWeight: textStyle?.fontWeight,
                        color: textStyle?.color,
                        textAlign: textStyle?.textAlign,
                        fontStyle: textStyle?.italic ? 'italic' : 'normal',
                        textDecoration: textStyle?.underline ? 'underline' : 'none',
                        lineHeight: 1.08,
                    }}
                >
                    {items.map((item, i) => (
                        <li
                            key={i}
                            style={{
                                marginLeft: item.level * 16,
                            }}
                        >
                            {item.text}
                        </li>
                    ))}
                </ol>
            )} */}
            {element.listStyle === 'unordered' && (
                <ul
                    className="pl-5 list-disc"
                    style={{
                        fontFamily: textStyle?.fontFamily,
                        fontSize: textStyle?.fontSize,
                        fontWeight: textStyle?.fontWeight,
                        color: textStyle?.color,
                        textAlign: textStyle?.textAlign,
                        listStylePosition: 'inside'
                    }}
                >
                    {items.map((item, i) => (
                        <li
                            key={i}
                            style={{
                                marginLeft: item.level * 16,
                            }}
                        >
                            {item.text}
                        </li>
                    ))}
                </ul>
            )
            }
            {element.listStyle === 'none' && (
                <ul
                    className="pl-5 list-disc"
                    style={{
                        fontFamily: textStyle?.fontFamily,
                        fontSize: textStyle?.fontSize,
                        fontWeight: textStyle?.fontWeight,
                        color: textStyle?.color,
                        textAlign: textStyle?.textAlign,
                        listStylePosition: 'inside',
                        listStyle: 'none'
                    }}
                >
                    {items.map((item, i) => (
                        <li key={i}>

                            {`${item.text}`}
                        </li>
                    ))}
                </ul>
            )
            }
            {isSelected && (
                <>
                    {(
                        ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as ResizeHandlePosition[]
                    ).map((pos) => (
                        <ResizeHandle
                            key={pos}
                            element={element}
                            position={pos}
                        />
                    ))}
                </>
            )}
        </div>
    );
}
