import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Brush, SlidersHorizontal, Layers } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { trimCanvas } from '@/utils/imageHendler';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

type Props = {
    open: boolean;
    onClose: () => void;
    onSave: (dataUrl: string) => void;
};



export function SignaturePadModal({ open, onClose, onSave }: Props) {
    const sigRef = useRef<SignatureCanvas>(null);
    const [penColor, setPenColor] = useState('#000000');
    const [penSize, setPenSize] = useState(2);
    const [backgroundColor, setBackgroundColor] = useState('rgba(0,0,0,0)');

    const handleClear = () => {
        sigRef.current?.clear();
    };

    const handleSave = () => {
        if (!sigRef.current) return;

        const canvas = sigRef.current.getCanvas();
        const trimmed = trimCanvas(canvas);
        const dataUrl = trimmed.toDataURL('image/png');

        onSave(dataUrl);
        onClose();
    };
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Desenho de Assinatura</DialogTitle>
                    <DialogDescription>
                        Você pode desenhar sua assinatura com o mouse ou touch da sua tela.
                    </DialogDescription>
                    <div className="flex flex-wrap items-center gap-3 rounded-md border bg-muted/30 p-3">
                        {/* Cor da assinatura */}
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center gap-2">
                                        <Brush className="h-4 w-4 text-muted-foreground" />
                                        <input
                                            type="color"
                                            value={penColor}
                                            onChange={(e) => setPenColor(e.target.value)}
                                            className="h-8 w-8 cursor-pointer rounded border p-0"
                                        />
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>Cor da assinatura</TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        {/* Espessura */}
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center gap-2 w-full sm:w-40">
                                        <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                                        <input
                                            type="range"
                                            min={1}
                                            max={6}
                                            step={0.5}
                                            value={penSize}
                                            onChange={(e) => setPenSize(Number(e.target.value))}
                                            className="w-full accent-primary"
                                        />
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>Espessura do traço</TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        {/* Fundo */}
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                                setBackgroundColor(
                                    backgroundColor === 'white'
                                        ? 'rgba(0,0,0,0)'
                                        : 'white'
                                )
                            }
                            className="flex items-center gap-2"
                        >
                            <Layers className="h-4 w-4" />
                            <span className="hidden sm:inline">
                                Fundo {backgroundColor === 'white' ? 'transparente' : 'white'}
                            </span>
                        </Button>
                    </div>

                </DialogHeader>

                <div className="border rounded-md bg-white">
                    <SignatureCanvas
                        ref={sigRef}
                        penColor={penColor}
                        backgroundColor={backgroundColor}
                        minWidth={penSize}
                        maxWidth={penSize + 1}
                        velocityFilterWeight={0.7}
                        canvasProps={{
                            width: 500,
                            height: 200,
                            className: 'w-full h-[200px]',
                        }}
                    />
                </div>

                <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={handleClear}>
                        Clear
                    </Button>

                    <Button onClick={handleSave}>
                        Use signature
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
